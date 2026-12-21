import { useState } from 'react'

const EMPTY_CARD = { cardholderName: '', cardNumber: '', expiry: '', cvv: '' }

function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function toPaymentRequest(method, card, walletNumber) {
  if (method === 'MobileWallet') {
    return { method, walletNumber: walletNumber.replace(/\D/g, '') }
  }
  const [month, year] = card.expiry.split('/')
  return {
    method,
    cardholderName: card.cardholderName.trim(),
    cardNumber: card.cardNumber.replace(/\D/g, ''),
    expiryMonth: Number(month) || null,
    expiryYear: year ? 2000 + Number(year) : null,
    cvv: card.cvv,
  }
}

export default function PaymentForm({ amount, busy, onSubmit }) {
  const [method, setMethod] = useState('Card')
  const [card, setCard] = useState(EMPTY_CARD)
  const [walletNumber, setWalletNumber] = useState('')

  function updateCard(event) {
    const { name, value } = event.target
    const formatted = name === 'cardNumber' ? formatCardNumber(value)
      : name === 'expiry' ? formatExpiry(value)
        : name === 'cvv' ? value.replace(/\D/g, '').slice(0, 4)
          : value
    setCard((current) => ({ ...current, [name]: formatted }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit(toPaymentRequest(method, card, walletNumber))
  }

  return (
    <form className="payment-form" onSubmit={handleSubmit} autoComplete="off" noValidate>
      <fieldset className="payment-methods mb-4">
        <legend className="form-label">Payment method</legend>
        <div className="row g-2">
          <div className="col-6">
            <input className="btn-check" type="radio" name="method" id="method-card" value="Card" checked={method === 'Card'} onChange={() => setMethod('Card')} />
            <label className="payment-method-option btn w-100" htmlFor="method-card">Card</label>
          </div>
          <div className="col-6">
            <input className="btn-check" type="radio" name="method" id="method-wallet" value="MobileWallet" checked={method === 'MobileWallet'} onChange={() => setMethod('MobileWallet')} />
            <label className="payment-method-option btn w-100" htmlFor="method-wallet">Mobile wallet</label>
          </div>
        </div>
      </fieldset>

      {method === 'Card' ? (
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label" htmlFor="card-name">Cardholder name</label>
            <input id="card-name" className="form-control" name="cardholderName" value={card.cardholderName} onChange={updateCard} required />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="card-number">Card number</label>
            <input id="card-number" className="form-control" name="cardNumber" inputMode="numeric" placeholder="4242 4242 4242 4242" value={card.cardNumber} onChange={updateCard} required />
          </div>
          <div className="col-6">
            <label className="form-label" htmlFor="card-expiry">Expiry (MM/YY)</label>
            <input id="card-expiry" className="form-control" name="expiry" inputMode="numeric" placeholder="12/29" value={card.expiry} onChange={updateCard} required />
          </div>
          <div className="col-6">
            <label className="form-label" htmlFor="card-cvv">CVV</label>
            <input id="card-cvv" className="form-control" name="cvv" inputMode="numeric" placeholder="123" value={card.cvv} onChange={updateCard} required />
          </div>
        </div>
      ) : (
        <div>
          <label className="form-label" htmlFor="wallet-number">Wallet mobile number</label>
          <input id="wallet-number" className="form-control" inputMode="numeric" placeholder="01xxxxxxxxx" value={walletNumber} onChange={(event) => setWalletNumber(event.target.value.replace(/\D/g, '').slice(0, 11))} required />
        </div>
      )}

      <div className="demo-note mt-4">
        <strong>Demo checkout. No real money is charged.</strong> Don't use a real card.
        Test card <code>4242 4242 4242 4242</code> is approved; <code>4000 0000 0000 0002</code> is declined.
        Wallet <code>01000000000</code> is declined; any other 01 number is approved.
      </div>

      <button className="btn btn-primary btn-lg w-100 mt-4" type="submit" disabled={busy}>
        {busy ? 'Processing payment…' : `Pay ${Number(amount).toLocaleString()} EGP`}
      </button>
    </form>
  )
}
