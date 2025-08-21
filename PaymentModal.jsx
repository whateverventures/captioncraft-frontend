import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Check, X, Crown, Zap } from 'lucide-react'

const PaymentModal = ({ isOpen, onClose, onSubscribe }) => {
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('basic')

  if (!isOpen) return null

  const plans = [
    {
      id: 'basic',
      name: 'Basic Plan',
      price: '$19',
      period: '/month',
      originalPrice: '$38',
      discount: '50% OFF',
      description: 'Perfect for getting started',
      features: [
        '50 caption generations per month',
        'All business categories',
        'Hashtag suggestions',
        'Email support',
        '7-day free trial'
      ],
      priceId: 'price_basic_monthly',
      popular: true
    }
  ]

  const upsells = [
    {
      id: 'pro_pack',
      name: 'AI SEO Prompt Pack Pro',
      price: '$15',
      period: 'one-time',
      description: 'Unlock advanced AI prompts for social media & email',
      features: [
        '5 bonus AI prompts for social media SEO',
        'Email newsletter optimization prompts',
        'Content repurposing templates',
        '2-minute video script guide',
        'Upselling SOP included'
      ],
      icon: Crown,
      color: 'bg-gradient-to-r from-purple-500 to-pink-500'
    },
    {
      id: 'micro_pack',
      name: 'Micro Content Pack',
      price: '$5',
      period: 'one-time',
      description: 'Quick wins for immediate content needs',
      features: [
        '10 ready-to-use caption templates',
        'Holiday & seasonal prompts',
        'Crisis communication templates',
        'Engagement boosting tactics'
      ],
      icon: Zap,
      color: 'bg-gradient-to-r from-blue-500 to-cyan-500'
    }
  ]

  const handleSubscribe = async (planId) => {
    setLoading(true)
    try {
      const response = await fetch('/api/payment/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_id: plans.find(p => p.id === planId)?.priceId,
          success_url: `${window.location.origin}/success`,
          cancel_url: `${window.location.origin}/cancel`
        })
      })

      const data = await response.json()
      if (data.checkout_url) {
        window.location.href = data.checkout_url
      }
    } catch (error) {
      console.error('Payment error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpsellPurchase = async (upsellId) => {
    setLoading(true)
    try {
      const upsell = upsells.find(u => u.id === upsellId)
      const amount = parseInt(upsell.price.replace('$', '')) * 100 // Convert to cents

      const response = await fetch('/api/payment/create-one-time-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount,
          product_name: upsell.name,
          success_url: `${window.location.origin}/success`,
          cancel_url: `${window.location.origin}/cancel`
        })
      })

      const data = await response.json()
      if (data.checkout_url) {
        window.location.href = data.checkout_url
      }
    } catch (error) {
      console.error('Payment error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Choose Your Plan</h2>
            <Button variant="ghost" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Main Subscription Plan */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Monthly Subscription</h3>
            <div className="grid gap-4">
              {plans.map((plan) => (
                <Card key={plan.id} className={`relative ${plan.popular ? 'ring-2 ring-indigo-500' : ''}`}>
                  {plan.popular && (
                    <Badge className="absolute -top-2 left-4 bg-indigo-500">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                          <span className="text-gray-500">{plan.period}</span>
                        </div>
                        {plan.originalPrice && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-gray-400 line-through">{plan.originalPrice}</span>
                            <Badge variant="destructive" className="text-xs">{plan.discount}</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={loading}
                      className="w-full"
                      size="lg"
                    >
                      {loading ? 'Processing...' : 'Start Free Trial'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Upsell Products */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Boost Your Results</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {upsells.map((upsell) => {
                const IconComponent = upsell.icon
                return (
                  <Card key={upsell.id} className="relative overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-1 ${upsell.color}`} />
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${upsell.color}`}>
                          <IconComponent className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{upsell.name}</CardTitle>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">{upsell.price}</span>
                            <span className="text-gray-500 text-sm">{upsell.period}</span>
                          </div>
                        </div>
                      </div>
                      <CardDescription>{upsell.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 mb-4">
                        {upsell.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-500" />
                            <span className="text-sm text-gray-600">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button 
                        onClick={() => handleUpsellPurchase(upsell.id)}
                        disabled={loading}
                        variant="outline"
                        className="w-full"
                      >
                        {loading ? 'Processing...' : 'Get This Pack'}
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Secure payment powered by Stripe • Cancel anytime • 30-day money-back guarantee</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentModal

