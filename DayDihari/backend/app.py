from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_marshmallow import Marshmallow
from flask_bcrypt import Bcrypt
from serializer import expense_schema, expenses_schema
app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = "mysql+pymysql://root:Rana%401234@127.0.0.1:3306/internship_db"
app.config['SECRET_KEY'] = 'your_secret_key' 
from models import db, User, Expense

db.init_app(app)
with app.app_context():
    db.create_all()
ma = Marshmallow(app)
bcrypt = Bcrypt(app)

from models import User, Expense
from serializer import ma
ma.init_app(app)

@app.route('/')
def hello_world():
    return 'Hello, World!'

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    user_by_username = User.query.filter_by(username=data['username']).first()
    user_by_email = User.query.filter_by(email=data['email']).first()

    if user_by_username:
        return jsonify({'message': 'Username already exists'}), 409

    if user_by_email:
        return jsonify({'message': 'Email already exists'}), 409

    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    new_user = User(username=data['username'], email=data['email'], password=hashed_password)
    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({
            'message': 'Signup successful!',
            'user': {
                'id': new_user.id,
                'username': new_user.username,
                'email': new_user.email
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({'message': str(e)}), 500


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    if user:
        if bcrypt.check_password_hash(user.password, data['password']):
            return jsonify({
                'message': 'Login successful!',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email
                }
            })
        return jsonify({'message': 'Incorrect password'}), 401

    return jsonify({'message': 'No account found for this email'}), 404

@app.route('/expense', methods=['POST'])
def add_expense():
    data = request.get_json()
    new_expense = Expense(description=data['description'], amount=data['amount'], user_id=data['user_id'])
    db.session.add(new_expense)
    db.session.commit()
    return expense_schema.jsonify(new_expense)

@app.route('/expense/user/<user_id>', methods=['GET'])
def get_expenses_by_user(user_id):
    expenses = Expense.query.filter_by(user_id=user_id).all()
    return expenses_schema.jsonify(expenses)

@app.route('/expense/<id>', methods=['GET'])
def get_expense(id):
    expense = Expense.query.get(id)
    return expense_schema.jsonify(expense)

@app.route('/expense/<id>', methods=['PUT'])
def update_expense(id):
    expense = Expense.query.get(id)
    data = request.get_json()
    expense.description = data['description']
    expense.amount = data['amount']
    db.session.commit()
    return expense_schema.jsonify(expense)

@app.route('/expense/<id>', methods=['DELETE'])
def delete_expense(id):
    expense = Expense.query.get(id)
    db.session.delete(expense)
    db.session.commit()
    return expense_schema.jsonify(expense)

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)
