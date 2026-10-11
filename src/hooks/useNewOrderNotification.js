import { useEffect, useRef, useState } from 'react'
import supabase from '../server/supabaseClient.js'

export default function useNewOrderNotification(onNewOrder, onSubscriptionError) {
    const audioRef = useRef(null)
    const [isAudioEnabled, setIsAudioEnabled] = useState(false)

    useEffect(() => {
        const audio = new Audio('/sounds/mixkit-arcade-retro-game-over-213.wav')
        audio.preload = 'auto'
        audioRef.current = audio

        const channel = supabase
            .channel('admin-new-orders')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'orders',
                },
                (payload) => {
                    const notificationSound = audioRef.current
                    if (!notificationSound) return

                    notificationSound.currentTime = 0
                    notificationSound.play().catch((error) => {
                        console.warn('Unable to play new order notification sound:', error)
                    })
                    onNewOrder(payload.new)
                },
            )
            .subscribe((status, subscriptionError) => {
                if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    onSubscriptionError?.(
                        subscriptionError?.message || `Realtime subscription ${status.toLowerCase()}.`,
                    )
                }
            })

        return () => {
            supabase.removeChannel(channel)
            audio.pause()
            audioRef.current = null
        }
    }, [onNewOrder, onSubscriptionError])

    async function enableAudio() {
        const audio = audioRef.current
        if (!audio) return

        try {
            audio.muted = true
            await audio.play()
            audio.pause()
            audio.currentTime = 0
            audio.muted = false
            setIsAudioEnabled(true)
        } catch (error) {
            console.warn('Unable to enable order notification sound:', error)
        }
    }

    return { enableAudio, isAudioEnabled }
}