import { Route, Routes, Navigate } from "react-router-dom";
import AuthLayout from "./components/auth/layout";
import AuthLogin from "./pages/auth/login";
import AuthRegister from "./pages/auth/register";
import AdminLayout from "./components/admin-view/layout";
import AdminDashboard from "./pages/admin-view/dashboard";
import AdminProducts from "./pages/admin-view/products";
import AdminOrders from "./pages/admin-view/orders";
import AdminFeatures from "./pages/admin-view/features";
import ShoppingLayout from "./components/shopping-view/layout";
import NotFound from "./pages/not-found";
import ShoppingHome from "./pages/shopping-view/home";
import ShoppingListing from "./pages/shopping-view/listing";
import ShoppingCheckout from "./pages/shopping-view/checkout";
import ShoppingAccount from "./pages/shopping-view/account";
import CheckAuth from "./components/common/check-auth"; // Компонент теперь используется
import UnauthPage from "./pages/unauth-page";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { checkAuth } from "./store/auth-slice";
import { Skeleton } from "@/components/ui/skeleton";
import PaypalReturnPage from "./pages/shopping-view/paypal-return";
import PaymentSuccessPage from "./pages/shopping-view/payment-success";
import SearchProducts from "./pages/shopping-view/search";

function App() {
	const { user, isAuthenticated, isLoading } = useSelector(
		(state) => state.auth
	);
	const dispatch = useDispatch();

	useEffect(() => {
		dispatch(checkAuth());
	}, [dispatch]);

	// Проверка загрузки остается
	if (isLoading) {
		return <Skeleton className="w-full h-screen bg-gray-900" />;
	}

	console.log(isLoading, user);

	return (
		<div className="flex flex-col overflow-visible bg-white">
			<Routes>
				{/* 1. Маршрут по умолчанию: ПЕРЕНАПРАВЛЕНИЕ НА ГЛАВНУЮ МАГАЗИНА */}
				<Route path="/" element={<Navigate to="/shop/home" replace />} />
				
				{/* 2. Маршруты Аутентификации: ЗАЩИЩЕНЫ (восстановлена CheckAuth) */}
				<Route
					path="/auth"
					element={
						<CheckAuth isAuthenticated={isAuthenticated} user={user} isAuthRoute={true}>
							<AuthLayout />
						</CheckAuth>
					}
				>
					<Route path="login" element={<AuthLogin />} />
					<Route path="register" element={<AuthRegister />} />
				</Route>
				
				{/* 3. Маршруты Администратора: ЗАЩИЩЕНЫ (восстановлена CheckAuth) */}
				<Route
					path="/admin"
					element={
						<CheckAuth isAuthenticated={isAuthenticated} user={user} isAdminRoute={true}>
							<AdminLayout />
						</CheckAuth>
					}
				>
					<Route path="dashboard" element={<AdminDashboard />} />
					<Route path="products" element={<AdminProducts />} />
					<Route path="orders" element={<AdminOrders />} />
					<Route path="features" element={<AdminFeatures />} />
				</Route>
				
				{/* 4. Маршруты Магазина: ОБЩИЙ LAYOUT */}
				<Route path="/shop" element={<ShoppingLayout />}>
				
					{/* Публичные маршруты (доступны всем) */}
					<Route index element={<Navigate to="home" replace />} /> 
					<Route path="home" element={<ShoppingHome />} />
					<Route path="listing" element={<ShoppingListing />} />
					<Route path="search" element={<SearchProducts />} />

					{/* Защищенные маршруты (восстановлена CheckAuth) */}
					<Route 
						path="checkout" 
						element={<CheckAuth isAuthenticated={isAuthenticated} user={user}><ShoppingCheckout /></CheckAuth>} 
					/>
					<Route 
						path="account" 
						element={<CheckAuth isAuthenticated={isAuthenticated} user={user}><ShoppingAccount /></CheckAuth>} 
					/>
					<Route 
						path="paypal-return" 
						element={<CheckAuth isAuthenticated={isAuthenticated} user={user}><PaypalReturnPage /></CheckAuth>} 
					/>
					<Route 
						path="payment-success" 
						element={<CheckAuth isAuthenticated={isAuthenticated} user={user}><PaymentSuccessPage /></CheckAuth>} 
					/>

				</Route>

				<Route path="/unauth-page" element={<UnauthPage />} />
				<Route path="*" element={<NotFound />} />
			</Routes>
		</div>
	);
}

export default App;