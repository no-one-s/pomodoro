import { useState } from "react"


function Home() {
    const [studyTime, setStudyTime] = useState("00:25");
    const [breakTime, setBreakTime] = useState("00:05");
    const [isRunning, setIsRunning] = useState(false);
    const [noOfCycles, setNoOfCycles] = useState(0);
    return (
    <div className="flex flex-wrap justify-center bg-gray-700">
        <div>
            <form onSubmit={(e)=>{
                e.preventDefault();
                runClock();
            }}>
                <div>
                    <label for="appt" >set Study Time:</label>
                    <input type="time" id="tp" value={studyTime} max="02:00" onChange={(e)=>setStudyTime(e.target.value)}/>
                </div>
                <div>
                    <label for="appt" >set Break Time:</label>
                    <input type="time" value={breakTime} max={studyTime} onChange={(e)=>setBreakTime(e.target.value)}/>
                </div>
                <div>
                    <button  >Submit</button>
                </div>
            </form>
        </div>

        
    </div>
    )
}

export default Home