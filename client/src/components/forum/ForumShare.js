import React, { useState } from 'react'
import { ThumbUpIcon, UserCircleIcon } from '@heroicons/react/solid'
import { useOutletContext } from 'react-router-dom'

export default function ForumShare() {
    const { allShared, likeSharedWorkout, tokenState } = useOutletContext()
    const [filter, setFilter] = useState('all')

    const shown = filter === 'liked' ? allShared.filter(each => each.likeWorkout.includes(tokenState.user._id)) : allShared

    return (
        <div className='forum-share grid grid-cols-4 gap-2 w-full'>
            <div className='col-start-1 col-end-5 justify-self-center flex flex-row justify-evenly items-center w-full'>
                <h1>All Shared Workouts</h1>
                <form className='form-control' onChange={event => setFilter(event.target.value)}>
                    <span className='flex flex-row gap-1 items-center'>
                        <input className='form-radio text-pink-500' type='radio' name='filter' id='all' value='all' defaultChecked></input>
                        <label htmlFor='all'>All</label>
                    </span>
                    <span className='flex flex-row gap-1 items-center'>
                        <input type='radio' name='filter' id='liked' value='liked'></input>
                        <label htmlFor='liked'>Liked</label>
                    </span>
                </form>
            </div>
            <div className='col-start-1 col-end-5'>
                {!shown.length ? <p className='text-center'>{filter === 'liked' ? 'no liked workouts yet' : 'add a workout to share'}</p> : shown.map(({ _id, likeWorkout, sharedWorkout }) => 
                <div className='flex flex-col p-1' key={_id}>
                <span className='flex flex-row justify-between items-center w-full border-b-2 border-sky-700'>
                    <h3>{sharedWorkout.date.slice(0, 10)}</h3>
                    <h3>{sharedWorkout.title}</h3>
                    <h3 className='flex flex-row gap-1 items-center'>
                    <UserCircleIcon className='h-5 w-5 text-sky-300' />
                    {sharedWorkout.username}
                    </h3>
                    <h3>{sharedWorkout.duration} mins</h3>
                    <h5>{(sharedWorkout.warmUp) ? ' Warmed up' : ' no warm up'}</h5>
                    <button id={_id} onClick={() => likeSharedWorkout(_id)} className='flex flex-row items-center gap-1 btn btn-xs'>
                        <ThumbUpIcon className='h-4 w-4'/>
                        {likeWorkout.length}
                    </button>
                </span>
                <ul className='flex flex-row flex-wrap gap-5 p-1.5'>
                    {sharedWorkout.exercises.map(exercise => 
                        <ul key={exercise._id}>
                            <li>{exercise.name}</li>
                            <ul>
                                <li>reps:</li>
                                {exercise.sets.map(set => 
                                    <li key={set._id}>
                                        {set.weight === 0 ? <p>{`${set.reps}`}</p> :  <p>{`${set.reps} : ${set.weight}`}</p> }
                                    </li>
                                )}
                            </ul>
                        </ul>
                    )}
                </ul>
                </div>)}
            </div>
        </div>
    )
}