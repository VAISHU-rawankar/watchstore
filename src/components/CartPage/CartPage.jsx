// src/pages/CartPage.jsx
import React, { useState } from "react";
import { Plus, Minus, Trash2, ArrowLeft, ShoppingBag } from "lucide-react";
import { useCart } from "../../CartContext";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import cartPageStyles from "../../assets/dummyStyles";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function CartPage() {
  const {
    cart,
    increment,
    decrement,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  // checkout form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [mobile, setMobile] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  // ensure mobile contains only digits and maximum 10 characters while typing
  const handleMobileChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10); // limit to 10 digits
    setMobile(digitsOnly);
  };

  // simple validation
  const isFormValid = () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !address.trim() ||
      !mobile.trim() ||
      !paymentMethod.trim()
    ) {
      return false;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneOk = /^[0-9]{10}$/.test(mobile.replace(/\s+/g, "")); // STRICT 10 digits
    return emailOk && phoneOk;
  };

  // Simulate payment processing:
  // - Cash on Delivery => success
  // - Online => 75% chance success
  const processPayment = (method) => {
    if (method === "Cash on Delivery") return true;
    if (method === "Online") {
      return Math.random() < 0.75;
    }
    return false;
  };

  // HANDLE SUBMIT: attempt payment; on success clear cart + clear form and show empty page
  // on failure, do not clear anything
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      toast.error("Please fill all required fields correctly.", {
        position: "top-right",
      });
      return;
    }

    if (!cart.length) {
      toast.error("Your cart is empty.", { position: "top-right" });
      return;
    }

    const paymentOk = processPayment(paymentMethod);

    if (paymentOk) {
      // Create Order API Call
      const userInfo = localStorage.getItem("userInfo") ? JSON.parse(localStorage.getItem("userInfo")) : null;
      const token = localStorage.getItem("authToken");

      if (!userInfo || !token) {
        toast.error("You must be logged in to place an order.", { position: "top-right" });
        return;
      }

      const orderItems = cart.map(item => ({
        name: item.name,
        qty: item.qty,
        img: item.img,
        price: item.price,
        watch: item.id
      }));

      axios.post(`${API_BASE_URL}/orders`, {
        orderItems,
        totalPrice: totalPrice, // Use context totalPrice
        paymentInfo: {
          id: `PAY-${Date.now()}`,
          status: "Paid" // Since simulated payment is successful
        },
        userId: userInfo._id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(() => {
          // clear cart so page becomes the empty-cart UI
          clearCart();

          // clear form fields
          setName("");
          setEmail("");
          setAddress("");
          setMobile("");
          setNote("");
          setPaymentMethod("");

          toast.success("Payment successful — order placed!", {
            position: "top-right",
          });
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to place order: " + (err.response?.data?.message || err.message), {
            position: "top-right",
          });
        });

      return;
    } else {
      // payment failed: keep everything as-is for retry
      toast.error("Payment failed. Please try again.", {
        position: "top-right",
      });
      return;
    }
  };

  // If cart is empty, show empty cart UI (no order details shown)
  if (!cart.length) {
    return (
      <>
        <ToastContainer />
        <div className={cartPageStyles.emptyCartContainer}>
          <div className={cartPageStyles.emptyCartCard}>
            <ShoppingBag size={48} className={cartPageStyles.emptyCartIcon} />
            <h2 className={cartPageStyles.emptyCartTitle}>
              Your cart is empty
            </h2>
            <p className={cartPageStyles.emptyCartText}>
              Looks like you haven't added any watches to your cart yet.
            </p>
            <Link to="/watches" className={cartPageStyles.emptyCartButton}>
              Browse Watches
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <ToastContainer />
      <div className={cartPageStyles.pageContainer}>
        <div className={cartPageStyles.maxWidthContainer}>
          {/* Header */}
          <div className={cartPageStyles.headerContainer}>
            <div className={cartPageStyles.backButtonContainer}>
              <Link
                to="/watches"
                className={cartPageStyles.backLink}
                aria-label="Back to watches"
              >
                <div className={cartPageStyles.backIconContainer}>
                  <ArrowLeft size={20} />
                </div>
                <span className={cartPageStyles.backText}>Back to Watches</span>
              </Link>
            </div>

            <h1 className={cartPageStyles.cartTitle}>Your Shopping Cart</h1>

            <button
              onClick={clearCart}
              className={cartPageStyles.clearCartButton}
              aria-label="Clear cart"
            >
              <Trash2 size={18} />
              Clear Cart
            </button>
          </div>

          <div className={cartPageStyles.mainGrid}>
            {/* Left column */}
            <div className={cartPageStyles.leftColumn}>
              <div className={cartPageStyles.formContainer}>
                <h2 className={cartPageStyles.formTitle}>Enter your details</h2>
                <p className={cartPageStyles.formSubtitle}>
                  All fields are required.
                </p>

                <form onSubmit={handleSubmit} className={cartPageStyles.form}>
                  <div className={cartPageStyles.inputGrid}>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className={cartPageStyles.inputBase}
                      required
                      aria-label="Full name"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className={cartPageStyles.inputBase}
                      required
                      aria-label="Email"
                    />
                  </div>

                  <input
                    type="text"
                    value={mobile}
                    onChange={handleMobileChange}
                    placeholder="Mobile number (10 digits)"
                    className={cartPageStyles.inputBase}
                    required
                    aria-label="Mobile number"
                  />

                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Address"
                    rows={3}
                    className={cartPageStyles.textareaBase}
                    required
                    aria-label="Address"
                  />

                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className={cartPageStyles.selectBase}
                    required
                    aria-label="Payment Method"
                  >
                    <option value="">Select Payment Method</option>
                    <option value="Online">Online</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>

                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Message / delivery instructions (optional)"
                    rows={2}
                    className={cartPageStyles.textareaBase}
                    aria-label="Message"
                  />

                  <div className={cartPageStyles.formButtonsContainer}>
                    <button
                      type="submit"
                      className={cartPageStyles.submitButton}
                    >
                      Submit Order
                    </button>

                    <Link
                      to="/"
                      className={cartPageStyles.continueShoppingButton}
                    >
                      Continue Shopping
                    </Link>
                  </div>
                </form>
              </div>

              {/* Cart Items */}
              <div className={cartPageStyles.cartItemsGrid}>
                {cart.map((item) => (
                  <div key={item.id} className={cartPageStyles.cartItemCard}>
                    <div className={cartPageStyles.cartItemImageContainer}>
                      <img
                        src={item.img}
                        alt={item.name}
                        className={cartPageStyles.cartItemImage}
                      />
                    </div>

                    <div className={cartPageStyles.cartItemContent}>
                      <h3 className={cartPageStyles.cartItemName}>
                        {item.name}
                      </h3>
                      <p className={cartPageStyles.cartItemPrice}>
                        {item.price}
                      </p>

                      <div className={cartPageStyles.quantityContainer}>
                        <div className={cartPageStyles.quantityControls}>
                          <button
                            onClick={() => decrement(item.id)}
                            className={cartPageStyles.quantityButton}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus size={16} />
                          </button>
                          <span className={cartPageStyles.quantityText}>
                            {item.qty}
                          </span>
                          <button
                            onClick={() => increment(item.id)}
                            className={cartPageStyles.quantityButton}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className={cartPageStyles.removeButton}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column */}
            <div className={cartPageStyles.orderSummaryContainer}>
              <h2 className={cartPageStyles.orderSummaryTitle}>
                Order Summary
              </h2>

              <div className={cartPageStyles.orderSummaryContent}>
                <div className={cartPageStyles.summaryRow}>
                  <span className={cartPageStyles.summaryLabel}>
                    Subtotal ({totalItems} items)
                  </span>
                  <span className={cartPageStyles.summaryValue}>
                    ₹{totalPrice.toFixed(2)}
                  </span>
                </div>

                <div className={cartPageStyles.summaryRow}>
                  <span className={cartPageStyles.summaryLabel}>Shipping</span>
                  <span className={cartPageStyles.summaryValue}>Free</span>
                </div>

                <div className={cartPageStyles.summaryRow}>
                  <span className={cartPageStyles.summaryLabel}>Tax (8%)</span>
                  <span className={cartPageStyles.summaryValue}>
                    ₹{(totalPrice * 0.08).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className={cartPageStyles.totalContainer}>
                <span>Total</span>
                <span>₹{(totalPrice * 1.08).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
