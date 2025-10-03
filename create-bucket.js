// Code from AWS Documentation then modified

// Initialize S3
const { S3 } = require('@aws-sdk/client-s3');
const s3 = new S3({ region: 'us-east-1' });

// Set Bucket Parameters (Bucket Name)
var bucketParams = {
  Bucket : "conners-test-bucket-8693"
};

// Create Bucket
function run() {
  s3.createBucket(bucketParams, function (err, data) {
    if (err) {
      console.log("Error", err);
    } else {
      console.log("Success", data.Location);
    }
  })
};

//Run
run();