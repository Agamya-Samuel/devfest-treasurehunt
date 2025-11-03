import Image from "next/image";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-indigo-100">
      <main className="flex flex-col items-center justify-center w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 md:p-12">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-6 text-indigo-800">
          DevFest Treasure Hunt
        </h1>
        
        <p className="text-lg md:text-xl text-gray-600 text-center mb-10 max-w-2xl">
          Embark on an exciting adventure across your campus! Scan QR codes, solve puzzles, and compete for amazing prizes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-10">
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h2 className="text-xl font-semibold mb-3 text-blue-800">How It Works</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Scan a QR code located around campus</li>
              <li>Verify your location</li>
              <li>Answer the challenge question</li>
              <li>Upload a selfie as proof</li>
              <li>Earn points and climb the leaderboard!</li>
            </ol>
          </div>
          
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h2 className="text-xl font-semibold mb-3 text-green-800">Rules</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Only registered participants can play</li>
              <li>Each QR can only be scanned a limited number of times</li>
              <li>Selfies must show you at the location</li>
              <li>No cheating or sharing answers</li>
              <li>Have fun and explore your campus!</li>
            </ul>
          </div>
          
          <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
            <h2 className="text-xl font-semibold mb-3 text-purple-800">Prizes</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>1st Place: ₹10,000 cash prize</li>
              <li>2nd Place: ₹5,000 cash prize</li>
              <li>3rd Place: ₹2,500 cash prize</li>
              <li>Special Challenges: Exciting goodies</li>
              <li>Participation: Digital certificate</li>
            </ul>
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-lg mb-6 text-gray-700">
            Ready to start your adventure?
          </p>
          <button 
            className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-full hover:bg-indigo-700 transition duration-300 transform hover:scale-105"
            onClick={() => document.getElementById('how-to-play')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Get Started
          </button>
        </div>
      </main>
      
      <section id="how-to-play" className="mt-16 w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 md:p-12">
        <h2 className="text-3xl font-bold mb-6 text-center text-indigo-800">How to Play</h2>
        
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-800 font-bold text-xl">
              1
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Register for the Event</h3>
              <p className="text-gray-600">
                Sign up using your college email ID. You&apos;ll receive a confirmation email with further instructions.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-800 font-bold text-xl">
              2
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Find QR Codes</h3>
              <p className="text-gray-600">
                Explore your campus to find QR codes placed at various locations. Each QR code represents a challenge.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-800 font-bold text-xl">
              3
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Scan & Verify</h3>
              <p className="text-gray-600">
                Scan the QR code with your phone&apos;s camera. You&apos;ll need to allow location access to verify you&apos;re at the right spot.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-800 font-bold text-xl">
              4
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Solve & Submit</h3>
              <p className="text-gray-600">
                Answer the challenge question and upload a selfie showing yourself at the location. Submit your response.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-800 font-bold text-xl">
              5
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Earn Points & Win</h3>
              <p className="text-gray-600">
                For each correct answer, you earn points. Climb the leaderboard and win exciting prizes!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
