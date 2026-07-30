export const calculateCartTotal = (cartItems, quantities)=>{

  // Missing/invalid quantities or prices would silently poison the total with NaN
  const subtotal = (cartItems || []).reduce(
    (acc, food) => acc + (Number(food?.price) || 0) * (Number(quantities?.[food?.id]) || 0),
    0
  );

  const shipping = subtotal === 0 ? 0 : 10;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  return {subtotal, shipping, tax, total};
}