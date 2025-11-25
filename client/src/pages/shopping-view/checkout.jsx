import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createNewOrder } from "@/store/shop/order-slice";
import { useNavigate } from "react-router-dom"; 
import { useToast } from "@/components/ui/use-toast";

function ShoppingCheckout() {
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [isPaymentStart, setIsPaymemntStart] = useState(false);
  const dispatch = useDispatch();
  const { toast } = useToast();
  const navigate = useNavigate();
  

  console.log(currentSelectedAddress, "cartItems");

  const totalCartAmount =
    cartItems && cartItems.items && cartItems.items.length > 0
      ? cartItems.items.reduce(
          (sum, currentItem) =>
            sum +
            (currentItem?.salePrice > 0
              ? currentItem?.salePrice
              : currentItem?.price) *
              currentItem?.quantity,
          0
        )
      : 0;

  function handleInitiatePaypalPayment() {
    if (cartItems.length === 0) {
      toast({
        title: "Your cart is empty. Please add items to proceed",
        variant: "destructive",
      });

      return;
    }
    
    // !!! ГЛАВНОЕ ИСПРАВЛЕНИЕ: ПРОВЕРКА АДРЕСА !!!
    if (!currentSelectedAddress) {
      toast({
        title: "Пожалуйста, выберите адрес!",
        description: "Для оформления заказа необходимо выбрать адрес доставки.",
        variant: "destructive",
      });
      return;
    }
    // !!! КОНЕЦ ИСПРАВЛЕНИЯ !!!

    const orderData = {
      userId: user?.id,
      cartId: cartItems?._id,
      cartItems: cartItems.items.map((singleCartItem) => ({
        productId: singleCartItem?.productId,
        title: singleCartItem?.title,
        image: singleCartItem?.image,
        price:
          singleCartItem?.salePrice > 0
            ? singleCartItem?.salePrice
            : singleCartItem?.price,
        quantity: singleCartItem?.quantity,
      })),
      addressInfo: {
        addressId: currentSelectedAddress?._id,
        address: currentSelectedAddress?.address,
        city: currentSelectedAddress?.city,
        pincode: currentSelectedAddress?.pincode,
        phone: currentSelectedAddress?.phone,
        notes: currentSelectedAddress?.notes,
      },
      orderStatus: "pending", 
      paymentMethod: "Manual", 
      paymentStatus: "pending",
      totalAmount: totalCartAmount,
      orderDate: new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    };

    setIsPaymemntStart(true);

    dispatch(createNewOrder(orderData)).then((data) => {
      console.log(data, "Order Creation Response");
      
      if (data?.payload?.success) {
        setIsPaymemntStart(false);
        const newOrderId = data?.payload?.orderId;
        
        toast({
            title: "✅ Ваш заказ успешно создан!",
            description: `ID заказа: ${newOrderId}. Перенаправление на главную через 3 секунды.`,
            variant: "default",
        });

        setTimeout(() => {
            navigate("/");
        }, 3000);
        
      } else {
        setIsPaymemntStart(false);
        toast({
            title: "❌ Ошибка при создании заказа!",
            description: "Проверьте консоль сервера для деталей.",
            variant: "destructive",
        });
      }
    });
  }
  
  return (
    <div className="flex flex-col">
      <div className="relative h-[300px] w-full overflow-hidden">
        <img src={img} className="h-full w-full object-cover object-center" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5 p-5">
        <Address
          selectedId={currentSelectedAddress}
          setCurrentSelectedAddress={setCurrentSelectedAddress}
        />
        <div className="flex flex-col gap-4">
          {cartItems && cartItems.items && cartItems.items.length > 0
            ? cartItems.items.map((item) => (
                <UserCartItemsContent key={item.productId} cartItem={item} />
              ))
            : null}
          <div className="mt-8 space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold">${totalCartAmount}</span>
            </div>
          </div>
          <div className="mt-4 w-full">
            <Button 
                onClick={handleInitiatePaypalPayment} 
                className="w-full"
                disabled={isPaymentStart || !currentSelectedAddress} // УСЛОВИЕ: БЛОКИРОВАТЬ, ЕСЛИ НЕТ АДРЕСА
            >
              {isPaymentStart
                ? "Обработка заказа..." 
                : "Подтвердить заказ"} 
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;