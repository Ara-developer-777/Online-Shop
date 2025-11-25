const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

// ИСПРАВЛЕННАЯ ФУНКЦИЯ: Создает заказ без вызова PayPal
const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
      totalAmount,
      cartId, // Используем cartId для удаления корзины
      // Все поля, связанные с PayPal, игнорируем, чтобы избежать ошибок
    } = req.body;

    // Создание нового заказа с временными статусами
    const newlyCreatedOrder = new Order({
      userId,
      cartId,
      cartItems,
      addressInfo,
      // Устанавливаем статус, который не требует немедленной обработки платежа
      orderStatus: "pending", 
      paymentMethod: "Manual", // Или "Cash on Delivery"
      paymentStatus: "pending",
      totalAmount,
    });

    await newlyCreatedOrder.save();

    // Очистка корзины после успешного создания заказа
    // if (cartId) {
    //     await Cart.findByIdAndDelete(cartId);
    // }
    

    // Возвращаем успешный ответ, чтобы фронтенд продолжил работу
    res.status(201).json({
      success: true,
      message: "Order created successfully (Payment skipped)",
      orderId: newlyCreatedOrder._id,
    });

  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured during order creation!",
    });
  }
};

// ВРЕМЕННО УДАЛЕНА: Эта функция не нужна без работающей системы PayPal
// const capturePayment = async (req, res) => { ... }; 

const getAllOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId });

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found!",
      });
    }

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

module.exports = {
  createOrder,
  getAllOrdersByUser,
  getOrderDetails,
};