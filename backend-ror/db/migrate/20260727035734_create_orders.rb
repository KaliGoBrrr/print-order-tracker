class CreateOrders < ActiveRecord::Migration[8.1]
  def change
    create_table :orders do |t|
      t.string :title
      t.integer :quantity
      t.string :image_url
      t.string :status, default: "PENDING"
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end
  end
end
