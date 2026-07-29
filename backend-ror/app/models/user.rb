class User < ApplicationRecord
  has_secure_password
  has_many :orders, dependent: :destroy

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true
  validates :role, inclusion: { in: %w[CUSTOMER STAFF ADMIN], message: "%{value} không phải là vai trò hợp lệ" }

  after_initialize :set_default_role, if: :new_record?

  def staff?
    role == "STAFF" || role == "ADMIN"
  end

  def admin?
    role == "ADMIN"
  end

  private

  def set_default_role
    self.role ||= "CUSTOMER"
  end
end
