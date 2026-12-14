class OrdersController < ApplicationController
  before_action :authenticate_user!
  before_action :authorize_staff!, only: [:update_status]

  def index
    if current_user.staff?
      orders = Order.includes(:user).order(created_at: :desc)
      render json: orders
    else
      orders = current_user.orders.order(created_at: :desc)
      render json: orders
    end
  end

  def create
    order = current_user.orders.build(order_params)

    if order.save
      render json: { message: "Tạo đơn đặt in thành công", order: order }, status: :created
    else
      render json: { error: order.errors.full_messages.first || "Lỗi tạo đơn hàng" }, status: :bad_request
    end
  end

  def update_status
    order = Order.find_by(id: params[:id])

    unless order
      render json: { error: "Không tìm thấy đơn hàng với ID này" }, status: :not_found
      return
    end

    if %w[PENDING PRINTING COMPLETED DONE].include?(params[:status])
      order.update(status: params[:status])
      render json: { message: "Cập nhật trạng thái thành công", order: order }, status: :ok
    else
      render json: { error: "Trạng thái không hợp lệ (Chỉ nhận PENDING, PRINTING, COMPLETED)" }, status: :bad_request
    end
  end

  def destroy
    order = Order.find_by(id: params[:id])

    unless order
      render json: { error: "Không tìm thấy đơn hàng" }, status: :not_found
      return
    end

    if current_user.role == "CUSTOMER"
      if order.user_id != current_user.id
        render json: { error: "Không có quyền xóa đơn hàng này" }, status: :forbidden
        return
      end
      if order.status != "PENDING"
        render json: { error: "Chỉ có thể hủy đơn hàng đang chờ xử lý" }, status: :bad_request
        return
      end
    end

    order.destroy
    render json: { message: "Xóa đơn hàng thành công" }, status: :ok
  end

  private

  def order_params
    params.permit(:title, :quantity, :image_url)
  end
end
