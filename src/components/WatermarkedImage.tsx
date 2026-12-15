import {useEffect, useState, type ImgHTMLAttributes} from 'react';
import {getWatermarkedImageUrl} from '../utils/watermark';

interface WatermarkedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
}

export function WatermarkedImage({
  src,
  alt,
  referrerPolicy = 'no-referrer',
  ...rest
}: WatermarkedImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);

  useEffect(() => {
    let active = true;
    setResolvedSrc(src);

    if (!src || src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('botanical:')) {
      return () => {
        active = false;
      };
    }

    void getWatermarkedImageUrl(src).then((watermarked) => {
      if (active && watermarked) {
        setResolvedSrc(watermarked);
      }
    });

    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      {...rest}
      src={resolvedSrc}
      alt={alt}
      referrerPolicy={referrerPolicy}
    />
  );
}
