import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Copy, Sparkles, Loader2, Crown } from 'lucide-react'
import PaymentModal from '@/components/PaymentModal.jsx'
import './App.css'

function App() {
  const [businessType, setBusinessType] = useState('')
  const [description, setDescription] = useState('')
  const [tone, setTone] = useState('friendly')
  const [captions, setCaptions] = useState([])
  const [hashtags, setHashtags] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [generationCount, setGenerationCount] = useState(0)
  const [isSubscribed, setIsSubscribed] = useState(false)

  const businessTypes = [
    { value: 'cafe', label: 'Cafe/Coffee Shop' },
    { value: 'restaurant', label: 'Restaurant' },
    { value: 'plumber', label: 'Plumber' },
    { value: 'electrician', label: 'Electrician' },
    { value: 'hairdresser', label: 'Hair Salon/Stylist' },
    { value: 'fitness_trainer', label: 'Fitness Trainer' },
    { value: 'boutique', label: 'Boutique/Clothing Store' }
  ]

  const tones = [
    { value: 'friendly', label: 'Friendly' },
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'energetic', label: 'Energetic' },
    { value: 'humorous', label: 'Humorous' }
  ]

  const generateCaptions = async () => {
    if (!businessType || !description.trim()) {
      setError('Please select a business type and provide a description.')
      return
    }

    // Check if user has exceeded free limit
    if (!isSubscribed && generationCount >= 3) {
      setShowPaymentModal(true)
      return
    }

    setLoading(true)
    setError('')
    setCaptions([])
    setHashtags([])

    try {
      const response = await fetch('/api/caption/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          business_type: businessType,
          description: description.trim(),
          tone: tone
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate captions')
      }

      const data = await response.json()
      setCaptions(data.captions || [])
      setHashtags(data.hashtags || [])
      
      // Increment generation count for free users
      if (!isSubscribed) {
        setGenerationCount(prev => prev + 1)
      }
    } catch (err) {
      setError('Failed to generate captions. Please try again.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  const copyFullPost = (caption, index) => {
    const fullPost = `${caption}\n\n${hashtags.join(' ')}`
    copyToClipboard(fullPost)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">CaptionCraft</h1>
          </div>
          <p className="text-xl text-gray-600">
            AI-powered social media captions for local businesses
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Generate engaging, professional captions in seconds
          </p>
          
          {/* Usage Counter and Upgrade Button */}
          <div className="flex items-center justify-center gap-4 mt-4">
            {!isSubscribed && (
              <div className="text-sm text-gray-600">
                Free generations used: {generationCount}/3
              </div>
            )}
            <Button
              onClick={() => setShowPaymentModal(true)}
              variant={isSubscribed ? "outline" : "default"}
              size="sm"
              className="gap-2"
            >
              <Crown className="h-4 w-4" />
              {isSubscribed ? 'Manage Subscription' : 'Upgrade to Pro'}
            </Button>
          </div>
        </div>

        {/* Input Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Generate Your Caption</CardTitle>
            <CardDescription>
              Tell us about your business and what you want to post about
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="business-type">Business Type</Label>
                <Select value={businessType} onValueChange={setBusinessType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your business type" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tone">Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {tones.map((toneOption) => (
                      <SelectItem key={toneOption.value} value={toneOption.value}>
                        {toneOption.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Post Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what you want to post about (e.g., 'new latte art', 'emergency plumbing repair', '20% off sale')"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                {error}
              </div>
            )}

            <Button 
              onClick={generateCaptions} 
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Captions...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Captions
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {captions.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Generated Captions</h2>
            
            {captions.map((caption, index) => (
              <Card key={index} className="relative">
                <CardHeader>
                  <CardTitle className="text-lg">Caption {index + 1}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">{caption}</p>
                    
                    {hashtags.length > 0 && (
                      <div className="border-t pt-4">
                        <p className="text-sm font-medium text-gray-600 mb-2">Suggested Hashtags:</p>
                        <p className="text-blue-600">{hashtags.join(' ')}</p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(caption)}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Caption
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyFullPost(caption, index)}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Full Post
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>© 2025 CaptionCraft. Helping local businesses shine on social media.</p>
        </div>
      </div>
      
      {/* Payment Modal */}
      <PaymentModal 
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSubscribe={() => {
          setIsSubscribed(true)
          setShowPaymentModal(false)
        }}
      />
    </div>
  )
}

export default App

