// Test upload function

import uploadFile from "upload";

await uploadFile({
    bucketName: "conners-test-bucket-8693",
    key: "package.json",   // S3 path
    filePath: "./package.json",      // local path
});
