module Admin
  class UsersController < ApplicationController
    PROTECTED_DEMO_EMAILS = %w[admin@admin.com staff1@test.com khach1@test.com].freeze

    before_action :authenticate_user!
    before_action :authorize_admin!
    before_action :set_user, only: [:update, :destroy]

    def index
      users = User.order(created_at: :desc).select(:id, :email, :name, :role, :created_at)
      render json: users
    end

    def create
      user = User.new(user_params)
      # Override role if provided
      user.role = params[:role] == "STAFF" || params[:role] == "ADMIN" ? params[:role] : "CUSTOMER"

      if user.save
        render json: { message: "Tạo tài khoản thành công", user: user.as_json(only: [:id, :email, :name, :role, :created_at]) }, status: :created
      else
        render json: { error: user.errors.full_messages.first || "Lỗi tạo tài khoản" }, status: :bad_request
      end
    end

    def update
      if PROTECTED_DEMO_EMAILS.include?(@user.email) && params[:role].present? && params[:role] != @user.role
        render json: { error: "Không thể đổi quyền tài khoản demo. Hãy tạo tài khoản mới để kiểm thử." }, status: :forbidden
        return
      end

      if @user.update(update_params)
        render json: { message: "Cập nhật thành công", user: @user.as_json(only: [:id, :email, :name, :role, :created_at]) }
      else
        render json: { error: @user.errors.full_messages.first || "Lỗi cập nhật" }, status: :bad_request
      end
    end

    def destroy
      if @user.id == current_user.id
        render json: { error: "Không thể tự xóa tài khoản đang đăng nhập" }, status: :bad_request
        return
      end

      if PROTECTED_DEMO_EMAILS.include?(@user.email)
        render json: { error: "Tài khoản demo được bảo vệ khỏi thao tác xóa. Hãy tạo tài khoản mới để kiểm thử." }, status: :forbidden
        return
      end

      if @user.destroy
        render json: { message: "Đã xóa tài khoản" }
      else
        render json: { error: "Lỗi xóa tài khoản (Có thể do còn dính đơn hàng)" }, status: :bad_request
      end
    end

    private

    def set_user
      @user = User.find(params[:id])
    rescue ActiveRecord::RecordNotFound
      render json: { error: "Không tìm thấy người dùng" }, status: :not_found
    end

    def user_params
      params.permit(:email, :password, :name, :role)
    end

    def update_params
      params.permit(:name, :role)
    end
  end
end
