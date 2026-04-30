// sw.js — Collection Hub Service Worker
const CACHE_NAME = 'ch-v1';
const ASSETS = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png'];

// ---- INSTALL ----
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

// ---- ACTIVATE ----
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ---- FETCH (Cache First) ----
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => cached))
  );
});

// ---- Firebase Messaging (Background Push) ----
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB4F92z_HvUTf8D0FHcEhbnfpTCAopRC-c",
  authDomain: "notification-489f5.firebaseapp.com",
  projectId: "notification-489f5",
  storageBucket: "notification-489f5.firebasestorage.app",
  messagingSenderId: "1090055760094",
  appId: "1:1090055760094:web:6782ed02e715aedbc2ba4f"
});

const messaging = firebase.messaging();

// Background message handler
messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {};
  self.registration.showNotification(title || '📦 Collection Update', {
    body: body || 'Your collection status has been updated.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'collection-notif',
    renotify: true,
    data: { url: '/' }
  });
});

// Notification click → open app
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then(list => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return clients.openWindow('/');
    })
  );
});
