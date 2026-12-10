import Image, { type ImageProps } from "next/image";
import { assetPath } from "@/lib/paths";

export function ShopImage({ src, alt, ...props }: ImageProps) {
  const resolved = typeof src === "string" ? assetPath(src) : src;
  return <Image src={resolved} alt={alt} {...props} />;
}
