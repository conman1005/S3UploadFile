import express from "express";
import path from "path";
import multer from "multer";
import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { uploadFile } from "./upload.mjs";

// Initialize Express (Page Hosting)
const app = express();
// Initialize Multer (holds files for uploading)
const upload = multer({ dest: "uploads/" }); 

// Serve static files (HTML, CSS, JS)
app.use(express.static("public"));

// Serve a specific HTML file for the root path
app.get('/', (req, res) => {
  res.sendFile(path.join('/Users/conne/Desktop/S3Upload/static/upload.html'));
});

// Serve a specific HTML file for the file-explorer path
app.get('/FileExplorer', (req, res) => {
  res.sendFile(path.join('/Users/conne/Desktop/S3Upload/static/file-explorer.html'));
});

const bucketName = "conners-test-bucket-8693"
const s3 = new S3Client({});

// Upload file when there is a post request from site/upload. Help from CharGPT
app.post("/upload", upload.single("file"), async (req, res) => {

  // Initialize S3 Path
  let S3Path = req.file.originalname;

  // Change Name of file if new name is entered
  if (req.body.newFileName && req.body.newFileName.trim() !== "") {
    S3Path = req.body.newFileName.trim();
  }
  //try to upload
  try {
    await uploadFile({
      bucketName: bucketName,
      key: S3Path,
      filePath: req.file.path,
    });
    res.json({ message: "File uploaded to Server Successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed. Contact Web Advisor." });
  }
});

// list files route
app.get("/files", async (req, res) => {
  try {
    const command = new ListObjectsV2Command({ Bucket: bucketName });
    const response = await s3.send(command);

    // make signed URLs so they can be clicked/downloaded
    const files = await Promise.all(
      (response.Contents || []).map(async (obj) => {
        const url = await getSignedUrl(
          s3,
          new GetObjectCommand({ Bucket: bucketName, Key: obj.Key }),
          { expiresIn: 3600 } // 1 hour expiry
        );
        return { key: obj.Key, url };
      })
    );

    res.json({ files });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not list files." });
  }
});

// Listen and host site on port 3000
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});