import { BadgeCheck, ShieldCheck, ShoppingCart, Tag } from "lucide-react";

function HighLights() {
  return (
    <div className="mt-10 grid grid-cols-1 px-2 md:grid-cols-2 lg:grid-cols-4">
      <div className="mt-4 flex items-center gap-4 sm:mt-6">
        <ShoppingCart size={24} color="#F86D72" />
        <div>
          <h4 className="font-semibold">Free Delivery</h4>
          <p className="text-sm text-gray-500">On selected book orders</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 sm:mt-6">
        <BadgeCheck size={24} color="#F86D72" />
        <div>
          <h4 className="font-semibold">Quality Guarantee</h4>
          <p className="text-sm text-gray-500">Curated titles you can trust</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 sm:mt-6">
        <Tag size={24} color="#F86D72" />
        <div>
          <h4 className="font-semibold">Daily offers</h4>
          <p className="text-sm text-gray-500">Catch sale books early</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 sm:mt-6">
        <ShieldCheck size={24} color="#F86D72" />
        <div>
          <h4 className="font-semibold">Secure checkout</h4>
          <p className="text-sm text-gray-500">Cash on delivery available</p>
        </div>
      </div>
    </div>
  );
}

export default HighLights;
