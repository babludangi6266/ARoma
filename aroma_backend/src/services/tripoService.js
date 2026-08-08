const axios = require('axios');
const FormData = require('form-data');
const { uploadToCloudinary } = require('../config/cloudinary');

/**
 * Service to interact with Tripo3D AI API for Image-to-3D model generation.
 */

const TRIPO_V2_BASE_URL = 'https://api.tripo3d.ai/v2/openapi';
const TRIPO_V3_BASE_URL = 'https://openapi.tripo3d.ai/v3';

/**
 * Upload image buffer to Tripo API to receive a file_token
 */
const uploadImageToTripo = async (imageBuffer, fileName = 'image.jpg', apiKey) => {
  const form = new FormData();
  form.append('file', imageBuffer, { filename: fileName });

  try {
    const response = await axios.post(`${TRIPO_V2_BASE_URL}/upload`, form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${apiKey}`,
      },
      timeout: 30000,
    });

    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data.image_token || response.data.data.file_token;
    }
    throw new Error(response.data?.message || 'Failed to upload image to Tripo AI');
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(`Tripo AI API Upload Error: ${error.response.data.message}`);
    }
    throw error;
  }
};

/**
 * Initiate Image-to-3D generation task
 */
const createTripoTask = async (fileToken, fileType = 'jpg', apiKey) => {
  const payload = {
    type: 'image_to_model',
    file: {
      type: fileType,
      file_token: fileToken,
    },
  };

  try {
    const response = await axios.post(`${TRIPO_V2_BASE_URL}/task`, payload, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data.task_id;
    }
    throw new Error(response.data?.message || 'Failed to create 3D task in Tripo AI');
  } catch (error) {
    if (error.response?.data?.message) {
      const msg = error.response.data.message;
      const sugg = error.response.data.suggestion ? ` (${error.response.data.suggestion})` : '';
      throw new Error(`Tripo AI API Error: ${msg}${sugg}`);
    }
    throw error;
  }
};

/**
 * Poll task status until complete or failed
 */
const pollTripoTask = async (taskId, apiKey, maxAttempts = 60, intervalMs = 3000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const response = await axios.get(`${TRIPO_V2_BASE_URL}/task/${taskId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      timeout: 15000,
    });

    if (response.data && response.data.code === 0 && response.data.data) {
      const { status, output, progress } = response.data.data;
      console.log(`[Tripo AI] Task ${taskId} status: ${status} (${progress || 0}%)`);

      if (status === 'success') {
        // output can contain pbr_model, model, or glb URL
        const glbUrl = output?.pbr_model || output?.model || output?.glb;
        if (!glbUrl) {
          throw new Error('Tripo task completed but no 3D model URL returned');
        }
        return glbUrl;
      }

      if (status === 'failed' || status === 'cancelled') {
        throw new Error(`Tripo 3D generation failed: ${response.data.data.error || 'Unknown error'}`);
      }
    }

    // Wait before next poll
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Tripo 3D generation timed out (exceeded 3 minutes)');
};

/**
 * High level function: Takes image buffer, generates 3D GLB via Tripo AI,
 * downloads GLB and uploads to Cloudinary permanently.
 */
const generate3DModel = async ({ imageBuffer, imageUrl, fileType = 'jpg' }) => {
  const apiKey = (process.env.TRIPO_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('TRIPO_API_KEY is not configured in backend environment variables (.env)');
  }

  let bufferToUse = imageBuffer;
  if (!bufferToUse && imageUrl) {
    // Fetch image buffer from Cloudinary/URL
    const imgRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    bufferToUse = Buffer.from(imgRes.data);
  }

  if (!bufferToUse) {
    throw new Error('No image buffer or URL provided for 3D model generation');
  }

  console.log('[Tripo AI] Uploading image to Tripo AI...');
  const fileToken = await uploadImageToTripo(bufferToUse, `dish.${fileType}`, apiKey);

  console.log(`[Tripo AI] Creating image-to-3D task (file_token: ${fileToken})...`);
  const taskId = await createTripoTask(fileToken, fileType, apiKey);

  console.log(`[Tripo AI] Task created with ID: ${taskId}. Polling for completion...`);
  const tripoGlbUrl = await pollTripoTask(taskId, apiKey);

  console.log(`[Tripo AI] Model generated successfully! Downloading GLB from: ${tripoGlbUrl}`);
  const glbResponse = await axios.get(tripoGlbUrl, { responseType: 'arraybuffer' });
  const glbBuffer = Buffer.from(glbResponse.data);

  console.log('[Tripo AI] Uploading GLB model to Cloudinary...');
  const cloudinaryResult = await uploadToCloudinary(glbBuffer, {
    folder: 'aroma/models',
    resource_type: 'raw',
  });

  console.log(`[Tripo AI] GLB uploaded to Cloudinary: ${cloudinaryResult.secure_url}`);

  return {
    modelUrl: cloudinaryResult.secure_url,
    modelPublicId: cloudinaryResult.public_id,
    taskId,
  };
};

module.exports = {
  uploadImageToTripo,
  createTripoTask,
  pollTripoTask,
  generate3DModel,
};
