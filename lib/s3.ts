import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  region: process.env.S3_REGION,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
});

/**
 * Generates a presigned PUT URL so the browser/Flutter app can upload
 * a KYC document (Aadhaar, PAN, GST, vehicle RC etc.) directly to S3/R2
 * without the file ever passing through our Next.js server.
 */
export async function getPresignedUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 minutes
  const publicUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;

  return { uploadUrl: url, publicUrl };
}

export function buildVendorDocumentKey(vendorId: string, docType: string, filename: string) {
  const safeName = filename.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  return `vendor-kyc/${vendorId}/${docType}-${Date.now()}-${safeName}`;
}
