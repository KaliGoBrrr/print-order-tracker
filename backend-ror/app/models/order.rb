class Order < ApplicationRecord
  belongs_to :user

  validates :title, presence: true
  validates :quantity, presence: true, numericality: { greater_than: 0 }
  validates :status, inclusion: { in: %w[PENDING PRINTING COMPLETED DONE], message: "%{value} không phải trạng thái hợp lệ" }

  after_initialize :set_default_status, if: :new_record?

  def as_json(options = {})
    super(options.merge(include: { user: { only: [:id, :name, :email] } }))
  end

  private

  def set_default_status
    self.status ||= "PENDING"
  end
end
