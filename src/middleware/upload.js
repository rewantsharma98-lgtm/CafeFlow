const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../public/uploads/profiles');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    // Keep the original extension, but clean it up slightly
    cb(null, 'profile-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const filename = file.originalname.toLowerCase();
  // Vulnerable file extension verification: checks if the filename contains any of the allowed extensions.
  // This allows 'shell.jpg.php' because it contains '.jpg'!
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.html', '.htm'];
  
  const isAllowed = allowedExtensions.some(ext => filename.includes(ext));
  
  if (isAllowed) {
    return cb(null, true);
  }
  cb(new Error('Upload error: Only image extensions (.jpg, .jpeg, .png, .gif) are permitted.'));
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

module.exports = upload;
