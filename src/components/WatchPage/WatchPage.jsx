// src/pages/WatchPage.jsx
import React, { useState, useMemo, useEffect } from "react";
import { Grid, User, Users, ShoppingCart, Minus, Plus } from "lucide-react";
import { useCart } from "../../CartContext"; // adjust path if needed
// import { WATCHES, FILTERS as RAW_FILTERS } from "../../assets/dummywdata";
import { FILTERS as RAW_FILTERS } from "../../assets/dummywdata"; // Keep filters for now or fetch them too
import { watchPageStyles } from "../../assets/dummyStyles";
import { API_BASE_URL } from "../../config";
import axios from "axios";

const ICON_MAP = { Grid, User, Users };
const FILTERS = RAW_FILTERS?.length
  ? RAW_FILTERS.map((f) => ({ ...f, icon: ICON_MAP[f.iconName] ?? Grid }))
  : [
    { key: "all", label: "All", icon: Grid },
    { key: "men", label: "Men", icon: User },
    { key: "women", label: "Women", icon: Users },
  ];

export default function WatchPage() {
  const [filter, setFilter] = useState("all");
  const { cart, addItem, increment, decrement, removeItem } = useCart();
  const [watches, setWatches] = useState([]);

  useEffect(() => {
    const fetchWatches = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/watches?limit=100`);
        setWatches(data.watches);
      } catch (error) {
        console.error("Error fetching watches:", error);
      }
    };
    fetchWatches();
  }, []);

  const filtered = useMemo(
    () =>
      watches.filter((w) => (filter === "all" ? true : w.gender === filter)),
    [filter, watches]
  );

  // helper: find qty in cart for a product id
  const getQty = (id) => {
    const it = cart.find((c) => String(c.id) === String(id));
    return it ? Number(it.qty || 0) : 0;
  };

  return (
    <div className={watchPageStyles.container}>
      <div className={watchPageStyles.headerContainer}>
        <div>
          <h1 className={watchPageStyles.headerTitle}>
            Timepieces{" "}
            <span className={watchPageStyles.titleAccent}>Curated</span>
          </h1>
          <p className={watchPageStyles.headerDescription}>
            A handpicked selection — clean presentation, zero borders. Choose a
            filter to refine.
          </p>
        </div>

        <div className={watchPageStyles.filterContainer}>
          {FILTERS.map((f) => {
            const Icon = f.icon;
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`${watchPageStyles.filterButtonBase} ${active
                  ? watchPageStyles.filterButtonActive
                  : watchPageStyles.filterButtonInactive
                  }`}
              >
                <Icon className={watchPageStyles.filterIcon} />
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={watchPageStyles.grid}>
        {filtered.map((w) => {
          const sid = String(w.id ?? w._id ?? w.sku ?? w.name);
          const qty = getQty(sid);

          return (
            <div key={sid} className={watchPageStyles.card}>
              {/* Image container: slightly shorter on small screens, full height on md+ */}
              <div className={watchPageStyles.imageContainer}>
                <img
                  src={w.img}
                  alt={w.name}
                  className={watchPageStyles.image}
                  draggable={false}
                />

                <div className={watchPageStyles.cartControlsContainer}>
                  {qty > 0 ? (
                    // show minus, qty, plus
                    <div className={watchPageStyles.cartQuantityControls}>
                      <button
                        aria-label={`decrease ${w.name}`}
                        onClick={() => {
                          if (qty > 1) decrement(sid);
                          else removeItem(sid); // remove when qty is 1
                        }}
                        className={watchPageStyles.cartButton}
                      >
                        <Minus className={watchPageStyles.filterIcon} />
                      </button>

                      <div className={watchPageStyles.cartQuantity}>{qty}</div>

                      <button
                        aria-label={`increase ${w.name}`}
                        onClick={() => increment(sid)}
                        className={watchPageStyles.cartButton}
                      >
                        <Plus className={watchPageStyles.filterIcon} />
                      </button>
                    </div>
                  ) : (
                    // show Add button when not in cart
                    <button
                      onClick={() =>
                        addItem({
                          id: sid,
                          name: w.name,
                          price: w.price,
                          img: w.img,
                        })
                      }
                      className={watchPageStyles.addToCartButton}
                    >
                      <ShoppingCart className={watchPageStyles.addToCartIcon} />
                      Add
                    </button>
                  )}
                </div>
              </div>

              <div className={watchPageStyles.productInfo}>
                <h3 className={watchPageStyles.productName}>{w.name}</h3>
                <p className={watchPageStyles.productDescription}>{w.desc}</p>
                <div className={watchPageStyles.productPrice}>{w.price}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
