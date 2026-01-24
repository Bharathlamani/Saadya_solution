# Image Upload API Documentation

## Overview
The Image Upload API provides endpoints for uploading and automatically compressing images for the Saadya Solution application. All images are compressed client-side in the frontend, but the backend also provides server-side compression capabilities.

## API Endpoints

### 1. General Image Upload
**Endpoint:** `POST /api/upload/image`

**Purpose:** Upload and compress any image file

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Parameters:
  - `file` (required): Image file (JPEG, PNG, WebP)
  - Max file size: 5MB

**Response:**
```json
{
  "success": true,
  "data": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "message": "Image uploaded and compressed successfully"
}
```

**Example (JavaScript/Frontend):**
```javascript
const formData = new FormData();
formData.append('file', imageFile);

const response = await fetch('/api/upload/image', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(data.data); // Base64 image string
```

---

### 2. Product Image Upload
**Endpoint:** `POST /api/upload/image-product`

**Purpose:** Upload and compress product images (optimized for 800x600px)

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Parameters:
  - `file` (required): Product image file
  - Max file size: 5MB

**Response:**
```json
{
  "success": true,
  "data": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "message": "Image uploaded and compressed successfully"
}
```

**Example:**
```javascript
const formData = new FormData();
formData.append('file', productImageFile);

const response = await fetch('/api/upload/image-product', {
  method: 'POST',
  body: formData
});

const { data } = await response.json();
// Use data for product.image_url
```

---

### 3. Service Image/Icon Upload
**Endpoint:** `POST /api/upload/image-service`

**Purpose:** Upload and compress service icons/images (optimized for 200x200px)

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Parameters:
  - `file` (required): Service icon/image file
  - Max file size: 5MB

**Response:**
```json
{
  "success": true,
  "data": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "message": "Service image uploaded and compressed successfully"
}
```

**Example:**
```javascript
const formData = new FormData();
formData.append('file', serviceIconFile);

const response = await fetch('/api/upload/image-service', {
  method: 'POST',
  body: formData
});

const { data } = await response.json();
// Use data for service.icon
```

---

## Image Compression Details

### Process
1. **Accept** - JPEG, PNG, WebP formats
2. **Resize** - Maintains aspect ratio while fitting within max dimensions
3. **Compress** - 85% JPEG quality for optimal balance
4. **Encode** - Convert to Base64 data URL
5. **Return** - Ready to use in frontend or database

### Optimization
- **Product Images:** Max 800x600px
- **Service Images:** Max 200x200px
- **Quality:** 85% (high quality with reduced file size)
- **Format:** JPEG (universal compatibility)
- **RGBA Conversion:** Handles transparency by converting to RGB

---

## Error Responses

### Invalid File Type
```json
{
  "detail": "Invalid file type. Allowed types: image/jpeg, image/png, image/webp"
}
```
**Status Code:** 400

### File Size Exceeded
```json
{
  "detail": "File size exceeds 5MB limit"
}
```
**Status Code:** 413

### Image Processing Failed
```json
{
  "detail": "Image processing failed: [error details]"
}
```
**Status Code:** 400

---

## Frontend Integration

### Current Implementation
The frontend already has client-side compression implemented:

```javascript
const compressImage = async (file, maxWidth = 800, maxHeight = 600) => {
  // Reads file, creates canvas, resizes, compresses
  // Returns base64 encoded image string
  return compressedImageDataUrl;
};
```

### Using the API (Optional Server-Side)
If you want to use server-side compression instead:

```javascript
const handleImageUpload = async (event) => {
  const file = event.target.files[0];
  
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch('/api/upload/image-product', {
      method: 'POST',
      body: formData
    });
    
    const { data } = await response.json();
    setProductImage(data); // Base64 string ready to use
  } catch (error) {
    console.error('Upload failed:', error);
  }
};
```

---

## Database Storage

Images are stored as:
- **Type:** Text (Long Text / VARCHAR)
- **Format:** Base64 data URL
- **Example:** `data:image/jpeg;base64,/9j/4AAQSkZJRg...`
- **Field:** 
  - Products: `image_url`
  - Services: `icon`

---

## Performance Notes

- **Client-side compression** (current): Immediate feedback, no server load
- **Server-side compression** (API): Useful for mobile apps or bulk uploads
- **File sizes**: Typically 50-150KB after compression
- **Quality**: 85% maintains excellent visual quality

---

## Testing the API

### cURL Example
```bash
curl -X POST "http://localhost:8000/api/upload/image-product" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/image.jpg"
```

### Python Example
```python
import requests

files = {'file': open('image.jpg', 'rb')}
response = requests.post(
    'http://localhost:8000/api/upload/image-product',
    files=files
)
print(response.json())
```

---

## Summary

✅ **Current Flow:**
1. User selects image in AdminDashboard
2. Frontend automatically compresses (client-side)
3. Base64 image stored in form state
4. Sent with product/service data to existing endpoints

✅ **Optional Server API:**
- POST `/api/upload/image` - General upload
- POST `/api/upload/image-product` - Product optimized
- POST `/api/upload/image-service` - Service optimized

All return Base64 data URL ready for database storage!
