// src/components/product/ProductSkeleton.jsx
const ProductSkeleton = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-card animate-pulse">
    <div className="aspect-[3/4] bg-dark-100" />
    <div className="p-3.5 flex flex-col gap-2.5">
      <div className="h-2.5 bg-dark-100 rounded w-1/3" />
      <div className="h-3.5 bg-dark-100 rounded w-4/5" />
      <div className="h-3.5 bg-dark-100 rounded w-3/5" />
      <div className="h-3 bg-dark-100 rounded w-2/5 mt-1" />
      <div className="flex gap-1.5 mt-1">
        {[1,2,3].map(i => (
          <div key={i} className="w-3.5 h-3.5 rounded-full bg-dark-100" />
        ))}
      </div>
    </div>
  </div>
);

export const ProductSkeletonGrid = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <ProductSkeleton key={i} />
    ))}
  </div>
);

export default ProductSkeleton;
