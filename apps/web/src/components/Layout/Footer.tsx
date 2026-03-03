import React from 'react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">About Us</h3>
            <p className="text-gray-400">
              The Digital Coffee Shop brings you the finest coffee experience,
              delivered with care to your doorstep.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Email: hello@digitalcoffeeshop.com</li>
              <li>Phone: +91-9876543210</li>
              <li>Address: 123 Coffee Street, Mumbai, India</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Hours</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Monday - Friday: 7:00 AM - 9:00 PM</li>
              <li>Saturday - Sunday: 8:00 AM - 10:00 PM</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
          <p>&copy; {currentYear} The Digital Coffee Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
