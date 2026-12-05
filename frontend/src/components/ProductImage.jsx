import { useMemo, useState } from 'react';
import { resolveMedicineImage } from '../services/api';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';

function pickPlaceholder(productType, animalGroups = []) {
  const type = typeof productType === 'string' && productType ? productType : 'medicine';
  const group = Array.isArray(animalGroups) && animalGroups.length === 1 ? animalGroups[0] : null;
  const key = group ? `${type}-${group.toLowerCase()}` : null;
  const map = {
    'medicine-mammals': '/placeholders/medicine-mammals.svg',
    'medicine-birds': '/placeholders/medicine-birds.svg',
    'medicine-fish': '/placeholders/medicine-fish.svg',
    'pet_food-mammals': '/placeholders/pet_food-mammals.svg',
    'pet_food-birds': '/placeholders/pet_food-birds.svg',
    'pet_food-fish': '/placeholders/pet_food-fish.svg',
    'item-mammals': '/placeholders/item-mammals.svg',
    'item-birds': '/placeholders/item-birds.svg',
    'item-fish': '/placeholders/item-fish.svg',
  };
  if (key && map[key]) return map[key];
  if (type === 'medicine') return '/placeholders/medicine-mammals.svg';
  if (type === 'pet_food') return '/placeholders/pet_food-mammals.svg';
  if (type === 'item') return '/placeholders/item-mammals.svg';
  return '/placeholders/generic.svg';
}

/**
 * Reusable product image with fixed aspect ratio, no cropping/stretching.
 * variant: "card" (aspect-[4/3]) | "square" (square, for tables) | "detail"
 */
export default function ProductImage({
  imageUrl,
  name = 'Product',
  productType = 'medicine',
  animalGroups = [],
  variant = 'card',
  className = '',
}) {
  const placeholder = useMemo(
    () => pickPlaceholder(productType, animalGroups),
    [productType, animalGroups]
  );
  const resolved = useMemo(() => {
    if (!imageUrl || typeof imageUrl !== 'string') return '';
    try { return resolveMedicineImage(imageUrl); } catch { return ''; }
  }, [imageUrl]);
  const [src, setSrc] = useState(resolved || placeholder);
  const [failed, setFailed] = useState(false);

  // Reset when imageUrl changes
  const key = `${resolved}|${placeholder}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setSrc(resolved || placeholder);
    setFailed(false);
  }

  const aspect =
    variant === 'square' ? 'aspect-square' :
    variant === 'detail' ? 'aspect-[4/3]' :
    'aspect-[4/3]';

  const padding = variant === 'square' ? 'p-1.5' : 'p-3';

  return (
    <div className={`relative w-full overflow-hidden rounded-lg bg-white ${aspect} ${className}`}>
      <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-white ${padding}`}>
        <img
          src={src}
          alt={name || 'Product'}
          loading="lazy"
          onError={() => {
            if (!failed) {
              setFailed(true);
              setSrc(placeholder);
            }
          }}
          className="h-full w-full object-contain object-center transition-transform duration-300"
        />
      </div>
      {!resolved && !failed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-white/90 to-transparent px-2 pb-2 pt-6">
          <p className="line-clamp-1 text-center text-[10px] font-medium text-slate-500">
            {PRODUCT_TYPE_LABELS[productType] || 'Product'}
          </p>
        </div>
      )}
    </div>
  );
}
