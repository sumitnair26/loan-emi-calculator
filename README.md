
# Loan EMI Calculator

An interactive web application to calculate your loan EMI, total interest, and view a detailed yearly repayment schedule. Built with React and Vite.

## Features

- Calculate EMI (Equated Monthly Installment) for any loan amount, interest rate, and tenure
- Enter yearly prepayments to see how they impact your loan
- View yearly breakdown of principal, interest, prepayments, and outstanding balance
- Clean, responsive UI

## Getting Started

### Prerequisites
- Node.js (v18 or above recommended)
- npm

### Installation

1. Clone the repository:
	```sh
	git clone https://github.com/sumitnair26/loan-emi-calculator.git
	cd loan-emi-calculator
	```
2. Install dependencies:
	```sh
	npm install
	```
3. Start the development server:
	```sh
	npm run dev
	```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

1. Enter the loan amount, interest rate, and tenure (in years).
2. Optionally, enter prepayment amounts for any year.
3. View the EMI, total interest, and repayment schedule update instantly.

## Project Structure

- `src/App.jsx` - Main React component with all logic and UI
- `src/App.css` - Styles
- `public/` - Static assets
- `index.html` - App entry point

## Build for Production

```sh
npm run build
```

## License

MIT
