const cloudinary = require('../config/cloudinary');

// @desc    Upload image to Cloudinary (or return local placeholder if Cloudinary not configured)
// @route   POST /api/v1/uploads
// @access  Private
const uploadImage = async (req, res, next) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ success: false, message: 'Image data or base64 is required' });
    }

    // Check if Cloudinary credentials are fully provided
    const isCloudinaryConfigured =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'demo';

    if (isCloudinaryConfigured) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(image, {
          folder: 'docconnect',
          resource_type: 'image',
        });

        return res.status(200).json({
          success: true,
          data: {
            url: uploadResponse.secure_url,
            publicId: uploadResponse.public_id,
          },
        });
      } catch (cloudinaryError) {
        console.error('Cloudinary API upload error:', cloudinaryError);
        // Fallback gracefully to returning base64 if upload fails
        return res.status(200).json({
          success: true,
          data: {
            url: image.startsWith('http') || image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`,
          },
        });
      }
    } else {
      // Offline/Dev mode: echo back valid data URL
      const dataUrl = image.startsWith('http') || image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`;
      return res.status(200).json({
        success: true,
        data: {
          url: dataUrl,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImage };
