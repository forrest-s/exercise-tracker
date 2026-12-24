import React, { useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ForumContext } from '../../context/forumProvider'

export default function WorkoutCard(props) {
    const { workoutId } = useParams()
    const navigate = useNavigate()
    const { shareWorkout, unshareWorkout, getShared } = useContext(ForumContext)
    // show the workout passed by the link, then replace it with the current one from the db
    const [workout, setWorkout] = useState(useLocation().state)
    const [errMsg, setErrMsg] = useState('')

    const showError = err => setErrMsg(err.response?.data?.errMsg || 'Something went wrong. Please try again.')

    useEffect(() => {
        let isMounted = true
        props.getWorkout(workoutId)
            .then(res => isMounted && setWorkout(res))
            .catch(err => isMounted && showError(err))
        return () => { isMounted = false }
    }, [workoutId])

    async function toggleShare() {
        setErrMsg('')
        try {
            await (workout.shared.isShared ? unshareWorkout(workoutId) : shareWorkout(workoutId))
            setWorkout(await props.getWorkout(workoutId))
            props.getWorkoutsExercises()
        }
        catch(err) {
            showError(err)
        }
    }
    async function deleteButton() {
        setErrMsg('')
        try {
            await props.deleteWorkout(workoutId)
            getShared()
            navigate('/profile/workouts')
        }
        catch(err) {
            showError(err)
        }
    }

    if (!workout) return <p>{errMsg || 'loading'}</p>

    const { _id, date, duration, warmUp, exercises, shared: { isShared } } = workout

    return (
        <>  
            {errMsg && <p className='alert alert-error'>{errMsg}</p>}
            <div key={_id} className='flex flex-row w-full justify-between items-center'>
                <h1 className='text-xl'>{date}</h1>
                <p>{duration} minutes</p>
                <p>Warm up: { warmUp ? 'Successful' : 'Next time!' }</p>
                <button className='badge badge-error' onClick={deleteButton}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-4 h-4 mr-2 stroke-current">   
                        <path strokeLinecap="round" stroke="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>                       
                    </svg>
                    Delete
                </button>
            </div>
            <div className='w-full flex flex-col items-center'>
            {exercises.filter(Boolean).map(each => 
                <div className='collapse w-full mb-2' key={each._id}>
                    <input type='checkbox'></input>
                    <span className='collapse-title flex flex-row w-full justify-between'>
                        <h3 className='self-start text-xl'>
                            {each.name}
                        </h3>
                        <span className='flex flex-row w-7/12 justify-evenly items-center'>
                            <span className='border rounded border-violet-600 text-violet-300 bg-violet-900 text-l py-.5 px-1.5'>
                                {each.category.title}
                            </span>
                            <h5 className='badge badge-outline'>
                                {each.sets.length === 1 ? `${each.sets.length} set` : `${each.sets.length} sets`}
                            </h5>
                        </span>
                    </span>
                    <ul className='collapse-content flex flex-row justify-evenly'>
                        {each.sets.map(set => 
                            <li key={set._id} className='badge'>
                                <h6>reps: {set.reps}</h6>
                                <h6 
                                    className='badge badge-info my-2' 
                                    style={{display: set.weight === 0 && 'none'}}
                                    >
                                    {` weight: ${set.weight}`}
                                </h6>
                            </li>)}
                    </ul>
                    <hr></hr>
                </div>
                )}
                { !isShared ? 
                    <button 
                        onClick={toggleShare} 
                        className='btn btn-sm text-green-400 border-green-900'
                        >
                            Share Workout
                    </button> 
                : 
                    <button 
                        onClick={toggleShare} 
                        className='btn btn-sm text-red-400 border-red-900'
                        >
                            Make Workout Private
                        </button> }
            </div>
        </>
    )
}