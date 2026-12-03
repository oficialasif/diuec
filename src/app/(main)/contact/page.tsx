'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-hot-toast'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Message received. Our team will respond shortly.')
    setFormData({ name: '', email: '', subject: '', message: '' })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-[#F4F3F8] text-[#181826] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-5xl mx-auto space-y-10"
      >
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex px-3.5 py-1.5 rounded-full bg-[#EFEBFD] text-[#6D4AFF] text-xs font-medium">
            Support &amp; Inquiries
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#181826] tracking-tight">
            Contact DIU Esports
          </h1>
          <p className="text-[#5E5E76] text-sm sm:text-base">
            Questions about tournaments, partnerships, or team verification? Reach out to our organizing committee.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-5">
            <div className="clay-card p-6 sm:p-7 space-y-6">
              <h2 className="font-display text-lg font-semibold text-[#181826]">Get in touch</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-[12px] bg-[#EFEBFD] text-[#6D4AFF] flex items-center justify-center shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#8C8CA1]">Email</p>
                    <p className="text-sm font-medium text-[#181826]">contact@diuec.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-[12px] bg-[#E9F9EF] text-[#16A34A] flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#8C8CA1]">Phone</p>
                    <p className="text-sm font-medium text-[#181826] tabular-nums">+880 1234-567890</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-[12px] bg-[#FFF3E8] text-[#EA580C] flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#8C8CA1]">Campus</p>
                    <p className="text-sm font-medium text-[#181826]">Daffodil Smart City, Ashulia, Dhaka</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <form onSubmit={handleSubmit} className="clay-card p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-medium text-[#2D2D42]">Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="clay-input h-11 w-full px-3.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-sm font-medium text-[#2D2D42]">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@diu.edu.bd"
                    className="clay-input h-11 w-full px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="subject" className="text-sm font-medium text-[#2D2D42]">Subject</label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Tournament inquiry"
                  className="clay-input h-11 w-full px-3.5 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="message" className="text-sm font-medium text-[#2D2D42]">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message"
                  className="clay-input w-full p-3.5 text-sm"
                />
              </div>

              <Button type="submit" size="lg" className="w-full gap-2">
                <Send className="w-4 h-4" />
                Send message
              </Button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
