import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchFoodDetails } from '../../components/service/foodService';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StoreContext } from '../../context/StoreContext';
import { getErrorMessage, logError } from '../../util/errorUtil';

const FoodDetails = () => {
  const { id } = useParams();
  const [data, setdata] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {increaseQty}  = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    const loadFoodDetails = async () => {
      setLoading(true);
      try {
        const foodData = await fetchFoodDetails(id);
        setdata(foodData);
        setError(null);
      } catch (err) {
        logError('FoodDetails.loadFoodDetails', err);
        const message = err.response?.status === 404
          ? 'This food item no longer exists.'
          : getErrorMessage(err, 'Could not load the food details.');
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    loadFoodDetails();
  }, [id]);
  

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  if (error) return (
    <div className="container text-center py-5">
      <i className="bi bi-exclamation-triangle fs-1 text-warning d-block mb-3"></i>
      <h5 className="text-muted">{error}</h5>
      <div className="d-flex gap-2 justify-content-center mt-3">
        <button className="btn btn-primary" onClick={() => navigate('/explore')}>
          Browse Menu
        </button>
      </div>
    </div>
  );

  const addToCart = async () => {
    const added = await increaseQty(data.id);
    if (added) navigate('/cart');
  };

  return (
    <section className="py-5">
      <div className="container px-4 px-lg-5 my-5">
        <div className="row gx-4 gx-lg-5 align-items-center">
          <div className="col-md-6">
            <img
              className="card-img-top mb-5 mb-md-0"
              src={data.imageUrl}
              alt={data.name || 'Food'}
            />
          </div>
          <div className="col-md-6">
            <div className="fs-5 mb-1">
              Category: <span className="badge text-bg-warning">{data.category}</span>
            </div>
            <h1 className="display-5 fw-bolder">{data.name}</h1>
            <div className="fs-5 mb-2">
              <span>&#8377;{data.price}</span>
            </div>
            <p className="lead">{data.description}</p>
            <div className="d-flex">
              <button className="btn btn-outline-dark flex-shrink-0" type="button" onClick={addToCart}>
                <i className="bi-cart-fill me-1"></i>
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FoodDetails;
