from flask_marshmallow import Marshmallow
import models
model = models.User
model = models.Expense

ma = Marshmallow()

class UserSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = models.User

class ExpenseSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = models.Expense
        include_fk = True

user_schema = UserSchema()
users_schema = UserSchema(many=True)
expense_schema = ExpenseSchema()
expenses_schema = ExpenseSchema(many=True)
