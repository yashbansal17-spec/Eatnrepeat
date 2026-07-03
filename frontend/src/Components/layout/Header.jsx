import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Route, Routes } from "react-router-dom";
import { logout } from "../../redux/actions/userActions";
import { fetchCartItems } from "../../redux/actions/cartActions";

import { toast } from "react-toastify";

import Search from "./Search";
import "../../App.css";

const Header = () => {
  const dispatch = useDispatch();

  // User state
  const { user, isAuthenticated } = useSelector((state) => state.user);

  // Cart state
  const { cartItems } = useSelector((state) => state.cart);

  // Calculate total quantity in cart
  const totalCartItems = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCartItems());
    }
  }, [dispatch, isAuthenticated]);

  const logoutHandler = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
  };

  return (
    <>
      <nav className="navbar row sticky-top">
        {/* Logo */}
        <div className="col-12 col-md-3">
          <Link to="/">
            <img
              src="/images/logo.webp"
              alt="EatnRepeat"
              className="logo"
            />
          </Link>
        </div>

        {/* Search */}
        <div className="col-12 col-md-6 mt-2 mt-md-0">
          <Routes>
            <Route path="/" element={<Search />} />
            <Route
              path="/eats/stores/search/:keyword"
              element={<Search />}
            />
          </Routes>
        </div>

        {/* Right Side */}
        <div className="col-12 col-md-3 mt-4 mt-md-0 text-center">
          <Link to="/cart" style={{ textDecoration: "none" }}>
            <span className="ml-3" id="cart">
              Cart
            </span>

            <span className="ml-1" id="cart_count">
              {totalCartItems}
            </span>
          </Link>

          {isAuthenticated && user ? (
            <div className="ml-4 dropdown d-inline">
              <Link
                to="/"
                className="btn dropdown-toggle text-white mr-4"
                id="dropDownMenuButton"
                data-toggle="dropdown"
              >
                <figure className="avatar avatar-nav">
                  <img
                    src={user?.avatar?.url}
                    alt={user?.name}
                    className="rounded-circle"
                  />
                </figure>

                <span>{user?.name}</span>
              </Link>

              <div className="dropdown-menu">
                <Link
                  className="dropdown-item"
                  to="/eats/orders/me/myOrders"
                >
                  Orders
                </Link>

                <Link className="dropdown-item" to="/users/me">
                  Profile
                </Link>

                <Link
                  className="dropdown-item text-danger"
                  to="/"
                  onClick={logoutHandler}
                >
                  Logout
                </Link>
              </div>
            </div>
          ) : (
            <Link to="/users/login" className="btn ml-4" id="login_btn">
              Login
            </Link>
          )}
        </div>
      </nav>
    </>
  );
};

export default Header;