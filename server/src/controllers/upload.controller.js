const cloudinary = require("../config/cloudinary");
const User = require("../models/User");
const { recordActivity } = require("../services/userActivity.service");

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    const imageType = ["avatar", "cover", "profile"].includes(req.body?.type)
      ? req.body.type
      : "avatar";

    if (imageType === "profile" && req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Chỉ quản trị viên mới có thể tải ảnh hiển thị trang cá nhân",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `yakiuo-erp/${imageType}s`,
          resource_type: req.file.mimetype.startsWith("video/") ? "video" : "image",
          ...(req.file.mimetype.startsWith("video/") ? { format: "mp4" } : {}),
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      uploadStream.end(req.file.buffer);
    });

    const user = await User.findById(req.user._id);

    if (!user) {
      // Upload lên Cloudinary nhưng không tìm thấy user
      // thì xóa ảnh vừa upload để tránh ảnh rác
      await cloudinary.uploader.destroy(result.public_id);

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const oldImageUrl = imageType === "cover"
      ? user.coverImage
      : imageType === "profile"
        ? user.profileShowcaseImage
        : user.avatar;
    if (imageType === "cover") {
      user.coverImage = result.secure_url;
    } else if (imageType === "profile") {
      const currentImages = Array.isArray(user.profileShowcaseImages) && user.profileShowcaseImages.length
        ? user.profileShowcaseImages
        : user.profileShowcaseImage ? [user.profileShowcaseImage] : [];
      if (currentImages.length >= 20) {
        return res.status(400).json({ success: false, message: "Tối đa 20 ảnh hiển thị" });
      }
      user.profileShowcaseImages = [...currentImages, result.secure_url];
      user.profileShowcaseImage = result.secure_url;
    } else {
      user.avatar = result.secure_url;
    }

    await user.save();
    if (imageType === "avatar") {
      req.app.get("io")?.emit("user:profile-updated", {
        user: {
          _id: String(user._id), fullName: user.fullName, username: user.username,
          avatar: user.avatar || "", avatarPosition: user.avatarPosition, avatarZoom: user.avatarZoom,
        },
      });
    }
    await recordActivity({
      user: user._id,
      type: imageType === "cover" || imageType === "profile" ? "cover_changed" : "avatar_changed",
      imageUrl: result.secure_url,
      oldImageUrl,
      newImageUrl: result.secure_url,
      ipAddress: req.ip,
      userAgent: req.get("user-agent") || "",
    });

    return res.status(201).json({
      success: true,
      message: `${imageType === "avatar" ? "Avatar" : "Profile image"} uploaded successfully`,
      data: {
        avatar: user.avatar,
        coverImage: user.coverImage,
        profileShowcaseImage: user.profileShowcaseImage,
        profileShowcaseImages: user.profileShowcaseImages,
      },
    });
  } catch (error) {
    console.error("Upload avatar failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload avatar",
    });
  }
};

const uploadCfsImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Vui lòng chọn ảnh hoặc GIF" });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "yakiuo-erp/cfs", resource_type: "image" },
        (error, uploadResult) => (error ? reject(error) : resolve(uploadResult)),
      );
      uploadStream.end(req.file.buffer);
    });

    return res.status(201).json({ success: true, data: { url: result.secure_url, format: result.format } });
  } catch (error) {
    console.error("Upload CFS image failed:", error);
    return res.status(500).json({ success: false, message: "Không thể tải ảnh lên" });
  }
};

const uploadCfsVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Vui lòng chọn video MP4 hoặc WebM" });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "yakiuo-erp/cfs-stories", resource_type: "video" },
        (error, uploadResult) => (error ? reject(error) : resolve(uploadResult)),
      );
      uploadStream.end(req.file.buffer);
    });

    if ((result.duration || 0) > 60) {
      await cloudinary.uploader.destroy(result.public_id, { resource_type: "video" });
      return res.status(400).json({ success: false, message: "Video Story chỉ được dài tối đa 60 giây" });
    }

    return res.status(201).json({
      success: true,
      data: {
        url: result.secure_url,
        // Cloudinary tạo ảnh từ frame đầu để điện thoại có thumbnail thay vì nền đen.
        posterUrl: cloudinary.url(result.public_id, {
          resource_type: "video",
          format: "jpg",
          secure: true,
          transformation: [{ start_offset: 0, width: 720, crop: "fill", gravity: "auto" }],
        }),
        duration: result.duration || 0,
        format: result.format,
      },
    });
  } catch (error) {
    console.error("Upload CFS video failed:", error);
    return res.status(500).json({ success: false, message: "Không thể tải video Story lên" });
  }
};

module.exports = {
  uploadImage,
  uploadCfsImage,
  uploadCfsVideo,
};
