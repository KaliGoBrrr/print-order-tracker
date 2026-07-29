class ApplicationController < ActionController::API
  attr_reader :current_user

  def authenticate_user!
    header = request.headers["Authorization"]
    token = header.split(" ").last if header

    if token.blank?
      render json: { error: "Chưa đăng nhập (Thiếu Token Bearer)" }, status: :unauthorized
      return
    end

    begin
      decoded = JWT.decode(token, jwt_secret, true, { algorithm: "HS256" })
      user_id = decoded[0]["id"]
      @current_user = User.find(user_id)
    rescue JWT::DecodeError, ActiveRecord::RecordNotFound
      render json: { error: "Token không hợp lệ hoặc đã hết hạn" }, status: :unauthorized
    end
  end

  def authorize_staff!
    unless current_user&.staff?
      render json: { error: "Quyền truy cập bị từ chối. Chỉ STAFF hoặc ADMIN mới có quyền này" }, status: :forbidden
    end
  end

  def authorize_admin!
    unless current_user&.admin?
      render json: { error: "Quyền truy cập bị từ chối. Cần quyền ADMIN tối cao" }, status: :forbidden
    end
  end

  private

  def jwt_secret
    ENV["JWT_SECRET"] || "super_secret_jwt_key_for_raksul_project"
  end
end
