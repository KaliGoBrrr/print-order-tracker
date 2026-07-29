class AuthController < ApplicationController
  def register
    user = User.new(user_params)
    user.role = "CUSTOMER" # Ép quyền mặc định cho đăng ký public

    if user.save
      token = generate_token(user)
      render json: {
        message: "Đăng ký thành công",
        token: token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
      }, status: :created
    else
      render json: { error: user.errors.full_messages.first || "Đăng ký thất bại" }, status: :bad_request
    end
  end

  def login
    user = User.find_by(email: params[:email])

    if user&.authenticate(params[:password])
      token = generate_token(user)
      render json: {
        message: "Đăng nhập thành công",
        token: token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
      }, status: :ok
    else
      render json: { error: "Email hoặc mật khẩu không đúng" }, status: :unauthorized
    end
  end

  private

  def user_params
    params.permit(:email, :password, :name, :role)
  end

  def generate_token(user)
    payload = { id: user.id, role: user.role, exp: 7.days.from_now.to_i }
    JWT.encode(payload, jwt_secret, "HS256")
  end
end
