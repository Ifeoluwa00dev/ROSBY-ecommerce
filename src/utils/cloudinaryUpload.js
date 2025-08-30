export const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "ecommerce_uploads"); // Use your preset name
  
    try {
      const response = await fetch("https://api.cloudinary.com/v1_1/djmm9vyam/image/upload", {
        method: "POST",
        body: formData,
      });
  
      if (!response.ok) {
        throw new Error("Failed to upload image");
      }
  
      const data = await response.json();
      return data.secure_url; // Returns the image URL
    } catch (error) {
      console.error("Upload error:", error);
      return null;
    }
  };
  