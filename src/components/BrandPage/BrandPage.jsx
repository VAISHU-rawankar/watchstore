import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Minus } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { brandPageStyles } from "../../assets/dummyStyles";
import { useCart } from "../../CartContext";

const BrandPage = () => {
  const { brandName } = useParams();
  const navigate = useNavigate();
  const [brandWatches, setBrandWatches] = useState([]);
  const { addItem, cart, increment, decrement } = useCart();

  useEffect(() => {
    const fetchWatches = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/watches/brand/${brandName}`);
        setBrandWatches(data);
      } catch (error) {
        console.error("Error fetching brand watches:", error);
        setBrandWatches([]);
      }
    };
    if (brandName) fetchWatches();
  }, [brandName]);



  // Scroll to top when this page mounts
  useEffect(() => {
    // ensure instant jump to top (no smooth scrolling)
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
      // also reset potential scroll on html/body for some browsers
      try {
        document.documentElement && (document.documentElement.scrollTop = 0);
        document.body && (document.body.scrollTop = 0);
      } catch (e) {
        /* ignore */
      }
    }
  }, []);

  // helper to find an item in cart
  const findInCart = (id) => cart.find((p) => p.id === id);

  if (!brandWatches.length) {
    return (
      <div className={brandPageStyles.container}>
        <div className={brandPageStyles.notFoundCard}>
          <h2 className={brandPageStyles.notFoundTitle}>No watches found</h2>
          <p className={brandPageStyles.notFoundText}>
            This brand has no watches listed in our collection yet.
          </p>
          <button
            onClick={() => navigate(-1)}
            className={brandPageStyles.goBackButton}
          >
            <ArrowLeft size={18} />
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={brandPageStyles.mainContainer}
    // style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <div className={brandPageStyles.headerContainer}>
          <div className={brandPageStyles.backButtonContainer}>
            <button
              onClick={() => navigate(-1)}
              className={brandPageStyles.backButton}
              aria-label="Go back"
            >
              <div className={brandPageStyles.backIcon}>
                <ArrowLeft size={20} />
              </div>
              <span className={brandPageStyles.backText}>Back</span>
            </button>
          </div>

          <div className={brandPageStyles.titleContainer}>
            <h1 className={brandPageStyles.title}>{brandName} Collections</h1>
          </div>
        </div>

        {/* Watch Grid */}
        <div className={brandPageStyles.grid}>
          {brandWatches.map((watch) => {
            const inCart = findInCart(watch._id);
            return (
              <div key={watch._id} className={brandPageStyles.card}>
                {/* Watch Image */}
                <div className={brandPageStyles.imageContainer}>
                  <img
                    src={watch.img}
                    alt={watch.name}
                    className={brandPageStyles.image}
                  />
                </div>

                {/* Watch Details */}
                <div className={brandPageStyles.detailsContainer}>
                  <h2 className={brandPageStyles.watchName}>{watch.name}</h2>
                  <p className={brandPageStyles.watchDesc}>{watch.desc}</p>

                  <div className={brandPageStyles.priceAndControls}>
                    <p className={brandPageStyles.price}>{watch.price}</p>

                    {/* If item in cart: show qty controls, else show Add */}
                    {inCart ? (
                      <div className={brandPageStyles.quantityContainer}>
                        <button
                          onClick={() => decrement(watch._id)}
                          aria-label={`Decrease ${watch.name} quantity`}
                          className={brandPageStyles.quantityButton}
                        >
                          <Minus size={16} />
                        </button>

                        <div className={brandPageStyles.quantityCount}>
                          {inCart.qty}
                        </div>

                        <button
                          onClick={() => increment(watch._id)}
                          aria-label={`Increase ${watch.name} quantity`}
                          className={brandPageStyles.quantityButton}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() =>
                          addItem({
                            id: watch._id,
                            name: watch.name,
                            price: watch.price,
                            img: watch.img, // match CartPage expectation
                          })
                        }
                        className={brandPageStyles.addButton}
                      >
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BrandPage;
