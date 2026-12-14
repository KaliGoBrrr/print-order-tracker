Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  scope :api do
    get "health", to: ->(env) { [200, { "Content-Type" => "application/json" }, [{ status: "OK", backend: "ror", label: "Ruby on Rails (ActiveRecord)", message: "Backend Ruby on Rails Print Tracker đang chạy!" }.to_json]] }

    post "auth/register", to: "auth#register"
    post "auth/login", to: "auth#login"

    resources :orders, only: [:index, :create, :destroy] do
      member do
        patch :status, to: "orders#update_status"
      end
    end

    namespace :admin do
      resources :users, only: [:index, :create, :update, :destroy]
      resources :orders, only: [:index, :update]
    end
  end
end
