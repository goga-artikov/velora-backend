import fs from "fs";
import path from "path";
import multer from "multer";
import { v4 } from "uuid";

function getTargetImageStorage(address: string) {
  const folder = `./uploads/${address}`;
  // papka yo'q bo'lsa, o'zi yaratadi (uploads/members, uploads/products)
  fs.mkdirSync(folder, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, folder);
    },
    filename: function (req, file, cb) {
      const extension = path.parse(file.originalname).ext;
      const random_name = v4() + extension;
      cb(null, random_name);
    },
  });
}

const makeUploader = (address: string) => {
  const storage = getTargetImageStorage(address);
  return multer({ storage });
};

export default makeUploader;
