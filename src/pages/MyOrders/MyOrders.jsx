import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../../context/StoreContext";
import { assets } from "../../assets/assets";
import { fetchOrders } from "../../components/service/orderService";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import "./MyOrders.css";

const statusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "delivered": return "success";
    case "preparing": return "warning";
    case "out for delivery": return "info";
    case "cancelled": return "danger";
    default: return "secondary";
  }
};

const MyOrders = () => {
  const { token } = useContext(StoreContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      setData(await fetchOrders(token));
    } catch { /* the service layer already logs the failure */ } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">My Orders</h2>
        <button className="btn btn-outline-primary btn-sm" onClick={loadOrders} disabled={loading}>
          <i className="bi bi-arrow-clockwise me-1"></i> Refresh
        </button>
      </div>

      {loading ? (
        <Spinner message="Loading your orders..." />
      ) : data.length === 0 ? (
        <EmptyState
          image={assets.delivery}
          title="No orders yet"
          description="Your order history will appear here."
          descriptionClass="text-muted"
        />
      ) : (
        <div className="row g-4">
          {data.map((order, index) => (
            <div key={index} className="col-12">
              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <div className="row align-items-center">
                    <div className="col-auto">
                      <img src={assets.delivery} alt="order" height={48} width={48} />
                    </div>

                    <div className="col">
                      <p className="mb-1 fw-semibold">
                        {order.orderedItems?.map((item, i) => (
                          <span key={i}>
                            {item.name} × {item.quantities ?? item.quantity}
                            {i !== order.orderedItems.length - 1 && ", "}
                          </span>
                        ))}
                      </p>
                      <small className="text-muted">
                        {order.orderedItems?.length || 0} item(s) &nbsp;|&nbsp; ₹{order.amount}
                      </small>
                    </div>

                    <div className="col-auto">
                      <span className={`badge bg-${statusColor(order.orderStatus)} text-capitalize`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
