import React, { useContext, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import { RAZORPAY_KEY } from "../../util/contants";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearCart } from "../../components/service/cartService";
import {
  createOrder,
  deleteOrder,
  verifyOrderPayment,
} from "../../components/service/orderService";
import ValidatedField from "../../components/common/ValidatedField";
import { useCartSummary } from "../../hooks/useCartSummary";
import { useFormState } from "../../hooks/useFormState";
import { formatCurrency } from "../../util/format";
import { handleImageError } from "../../util/foodImage";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Delhi","Jammu & Kashmir","Ladakh","Puducherry"
];

const PlaceOrder = () => {
  const { setQuantities, token } = useContext(StoreContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { data, errors, setErrors, onChange } = useFormState({
    firstName: "", lastName: "", email: "",
    phoneNumber: "", address: "", state: "", city: "", zip: "",
  });
  const { cartItems, quantities, subtotal, shipping, tax, total } = useCartSummary();

  const validate = () => {
    const e = {};
    if (!data.firstName.trim())  e.firstName   = "First name is required";
    if (!data.lastName.trim())   e.lastName    = "Last name is required";
    if (!data.email.trim())      e.email       = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(data.email)) e.email = "Enter a valid email";
    if (!data.phoneNumber.trim()) e.phoneNumber = "Phone number is required";
    else if (!/^[0-9]{10}$/.test(data.phoneNumber)) e.phoneNumber = "Enter a valid 10-digit number";
    if (!data.address.trim())    e.address     = "Address is required";
    if (!data.state)             e.state       = "Please select a state";
    if (!data.city.trim())       e.city        = "City is required";
    if (!data.zip.trim())        e.zip         = "ZIP code is required";
    else if (!/^[0-9]{6}$/.test(data.zip)) e.zip = "Enter a valid 6-digit ZIP";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before continuing.");
      return;
    }
    setLoading(true);

    const orderData = {
      userAddress: `${data.firstName} ${data.lastName}, ${data.address}, ${data.city}, ${data.state} - ${data.zip}`,
      phoneNumber: data.phoneNumber,
      email: data.email,
      orderedItems: cartItems.map(item => ({
        foodId: item.id,
        quantities: quantities[item.id] ?? 1,
        price: item.price * quantities[item.id],
        category: item.category,
        imageUrl: item.imageUrl,
        description: item.description,
        name: item.name,
      })),
      amount: Number(total.toFixed(2)),
      orderStatus: "preparing",
    };

    try {
      const response = await createOrder(orderData, token);
      if (response.status === 201 && response.data.razorpayOrderId) {
        initiateRazorPayment(response.data);
      } else {
        toast.error("Unable to place order. Please try again.");
      }
    } catch {
      toast.error("Unable to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const initiateRazorPayment = (order) => {
    const options = {
      key: RAZORPAY_KEY,
      amount: Math.round(order.amount * 100),
      currency: "INR",
      name: "Food Land",
      description: "Food order payment",
      order_id: order.razorpayOrderId,
      handler: async (razorpayResponse) => await verifyPayment(razorpayResponse),
      prefill: {
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        contact: data.phoneNumber,
      },
      theme: { color: "#ff6b35" },
      modal: {
        ondismiss: async () => {
          toast.error("Payment cancelled.");
          await cancelOrder(order.id);
        },
      },
    };
    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  const verifyPayment = async (razorpayResponse) => {
    try {
      const response = await verifyOrderPayment(
        {
          razorpay_payment_id: razorpayResponse.razorpay_payment_id,
          razorpay_order_id:   razorpayResponse.razorpay_order_id,
          razorpay_signature:  razorpayResponse.razorpay_signature,
        },
        token
      );
      if (response.status === 200) {
        toast.success("🎉 Payment Successful! Your order is confirmed.");
        await clearCartOnServer();
        navigate("/myorders");
      } else {
        toast.error("Payment verification failed.");
      }
    } catch {
      toast.error("Payment failed. Please try again.");
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      await deleteOrder(orderId, token);
    } catch { /* order cleanup failure is non-fatal */ }
  };

  const clearCartOnServer = async () => {
    try {
      await clearCart(token);
      setQuantities({});
    } catch { /* cart is cleared server-side on the next order anyway */ }
  };

  return (
    <div className="checkout-wrapper">
      {/* Progress steps */}
      <div className="checkout-step mb-4">
        <div className="step active"><i className="bi bi-cart-check-fill"></i> Cart</div>
        <div className="divider"></div>
        <div className="step active"><i className="bi bi-person-fill"></i> Details</div>
        <div className="divider"></div>
        <div className="step text-muted"><i className="bi bi-credit-card"></i> Payment</div>
      </div>

      <div className="row g-4">
        {/* LEFT — Billing Form */}
        <div className="col-lg-7">
          <div className="card p-4">
            <h5 className="fw-bold mb-4">
              <i className="bi bi-person-lines-fill me-2 text-primary"></i>
              Delivery Information
            </h5>

            <form onSubmit={onSubmit} noValidate>
              <div className="row g-3">
                <ValidatedField
                  label="First Name"
                  name="firstName"
                  placeholder="John"
                  columnClass="col-sm-6"
                  value={data.firstName}
                  error={errors.firstName}
                  onChange={onChange}
                />
                <ValidatedField
                  label="Last Name"
                  name="lastName"
                  placeholder="Doe"
                  columnClass="col-sm-6"
                  value={data.lastName}
                  error={errors.lastName}
                  onChange={onChange}
                />
                <ValidatedField
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  icon="bi-envelope"
                  value={data.email}
                  error={errors.email}
                  onChange={onChange}
                />
                <ValidatedField
                  label="Phone Number"
                  name="phoneNumber"
                  type="tel"
                  placeholder="9876543210"
                  icon="bi-telephone"
                  maxLength={10}
                  value={data.phoneNumber}
                  error={errors.phoneNumber}
                  onChange={onChange}
                />
                <ValidatedField
                  label="Street Address"
                  name="address"
                  placeholder="House no., Street, Area"
                  icon="bi-geo-alt"
                  value={data.address}
                  error={errors.address}
                  onChange={onChange}
                />
                <ValidatedField
                  label="State"
                  name="state"
                  placeholder="Select state..."
                  options={INDIAN_STATES}
                  columnClass="col-md-5"
                  value={data.state}
                  error={errors.state}
                  onChange={onChange}
                />
                <ValidatedField
                  label="City"
                  name="city"
                  placeholder="Mumbai"
                  columnClass="col-md-4"
                  value={data.city}
                  error={errors.city}
                  onChange={onChange}
                />
                <ValidatedField
                  label="ZIP Code"
                  name="zip"
                  placeholder="400001"
                  columnClass="col-md-3"
                  maxLength={6}
                  value={data.zip}
                  error={errors.zip}
                  onChange={onChange}
                />
              </div>

              <hr className="my-4" />

              {/* Payment info */}
              <div className="d-flex align-items-center gap-2 mb-3 p-3 rounded-3" style={{ background: "#fff4f0" }}>
                <i className="bi bi-shield-lock-fill text-primary fs-5"></i>
                <div>
                  <div className="fw-semibold small">Secure Payment via Razorpay</div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    Your payment info is encrypted and secure
                  </div>
                </div>
                <img src="https://razorpay.com/favicon.ico" alt="Razorpay" height={20} className="ms-auto" />
              </div>

              <button
                className="btn checkout-btn w-100"
                type="submit"
                disabled={cartItems.length === 0 || loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</>
                ) : (
                  <><i className="bi bi-lock-fill me-2"></i>Pay {formatCurrency(total)} Securely</>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT — Order Summary */}
        <div className="col-lg-5">
          <div className="card summary-card p-4">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-receipt me-2 text-primary"></i>
              Order Summary
              <span className="badge bg-primary ms-2 rounded-pill" style={{ fontSize: "0.7rem" }}>
                {cartItems.length}
              </span>
            </h5>

            <div className="mb-3" style={{ maxHeight: 280, overflowY: "auto" }}>
              {cartItems.map(item => (
                <div key={item.id} className="order-item-row">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="order-item-img"
                    onError={handleImageError("44x44", "F")}
                  />
                  <div className="flex-grow-1">
                    <div className="fw-semibold small">{item.name}</div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      ₹{item.price} × {quantities[item.id]}
                    </div>
                  </div>
                  <div className="fw-bold small">{formatCurrency(item.price * quantities[item.id])}</div>
                </div>
              ))}
            </div>

            <hr />

            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Delivery fee</span>
              <span className="text-success">{formatCurrency(shipping)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-3">
              <span className="text-muted">Tax (10%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>

            <hr />

            <div className="d-flex justify-content-between fw-bold">
              <span>Total</span>
              <span className="text-primary fs-5">{formatCurrency(total)}</span>
            </div>

            <div className="mt-3 p-2 rounded-3 text-center" style={{ background: "#f0fff4", fontSize: "0.8rem" }}>
              <i className="bi bi-truck me-1 text-success"></i>
              <span className="text-success fw-semibold">Estimated delivery: 25–35 minutes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;
