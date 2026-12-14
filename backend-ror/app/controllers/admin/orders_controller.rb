module Admin
  class OrdersController < ApplicationController
    before_action :authenticate_user!
    before_action :authorize_staff!

    def index
      orders = Order.includes(:user).order(created_at: :desc)
      
      # Cần trả về format giống node.js
      render json: orders.as_json(
        include: {
          user: { only: [:name, :email] }
        }
      )
    end

    def update
      order = Order.find(params[:id])
      valid_statuses = ["PENDING", "PRINTING", "COMPLETED", "DONE"]
      
      if valid_statuses.include?(params[:status])
        if order.update(status: params[:status])
          render json: { 
            message: "Cập nhật trạng thái thành công", 
            order: order.as_json(include: { user: { only: [:name, :email] } }) 
          }
        else
          render json: { error: "Lỗi cập nhật trạng thái" }, status: :bad_request
        end
      else
        render json: { error: "Trạng thái không hợp lệ" }, status: :bad_request
      end
    rescue ActiveRecord::RecordNotFound
      render json: { error: "Không tìm thấy đơn hàng" }, status: :not_found
    end
  end
end
