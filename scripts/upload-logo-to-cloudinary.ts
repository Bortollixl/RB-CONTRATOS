import { v2 as cloudinary } from 'cloudinary'
import dotenv from 'dotenv'

dotenv.config({ path: ['.env.local', '.env'] })

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

async function main() {
  const result = await cloudinary.uploader.upload('public/images/gruporb.png', {
    public_id: 'gruporb',
    overwrite: true,
  })

  console.log('Cloudinary upload result:')
  console.log(result)
}

main().catch((error) => {
  console.error('Cloudinary upload failed:', error)
  process.exit(1)
})
