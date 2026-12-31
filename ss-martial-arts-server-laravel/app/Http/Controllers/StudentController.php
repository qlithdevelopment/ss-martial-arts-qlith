<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Exception;
use Illuminate\Support\Facades\Storage;

class StudentController extends Controller
{
    /**
     * Display a listing of students (Paginator list).
     */
    public function index(Request $request)
    {
        try {
            $perPage = (int) $request->query('per_page', 10);
            if ($perPage < 1 || $perPage > 100) {
                $perPage = 10;
            }

            $search = $request->query('search');
            $batchId = $request->query('batch_id');
            $paymentStatus = $request->query('payment_status');
            $status = $request->query('status');

            $query = User::leftJoin('batches', 'users.batch_id', '=', 'batches.id')
                ->where('users.role', 'student')
                ->select(
                    'users.id',
                    'users.name',
                    'users.father_name',
                    'users.mother_name',
                    'users.gender',
                    'users.date_of_birth',
                    'users.height',
                    'users.weight',
                    'users.address',
                    'users.mobile_number',
                    'users.joining_date',
                    'users.reg_no',
                    'users.email',
                    'users.role',
                    'users.batch_id',
                    'users.branch_id',
                    'users.sensei',
                    'users.belt',
                    'users.avatar',
                    'users.notes',
                    'users.total_fee',
                    'users.status',
                    'users.is_full_payment',
                    'users.id_proof_name',
                    'users.id_proof_number',
                    'users.created_at',
                    'batches.name as batch_name',
                    'users.branch_id as branch_name',
                    'users.profile_image',
                );

            // Apply search filter if search parameter is present
            if (!empty($search)) {
                $normalizedSearch = strtolower(trim($search));               
                $fullyPaidPhrases = ['fully paid', 'full payment', 'full paid', 'paid'];
                $paymentPendingPhrases = ['payment pending', 'pending', 'not fully paid', 'unpaid', 'due'];

                $query->where(function ($q) use ($search, $normalizedSearch, $fullyPaidPhrases, $paymentPendingPhrases) {
                    $q->Where('users.reg_no', 'LIKE', "%{$search}%")
                        ->orWhere('users.email', 'LIKE', "%{$search}%")
                        ->orWhere('users.name', 'LIKE', "%{$search}%")
                        ->orWhere('users.belt', 'LIKE', "%{$search}%")
                        ->orWhere('batches.name', 'LIKE', "%{$search}%");

                    if (in_array($normalizedSearch, $fullyPaidPhrases, true)) {
                        $q->orWhere('users.is_full_payment', true);
                    } elseif (in_array($normalizedSearch, $paymentPendingPhrases, true)) {
                        $q->orWhere('users.is_full_payment', false);
                    }
                });
            }

            // Dedicated filter controls (separate from the free-text search above)
            if (!empty($batchId)) {
                $query->where('users.batch_id', $batchId);
            }

            if ($paymentStatus === 'paid') {
                $query->where('users.is_full_payment', true);
            } elseif ($paymentStatus === 'pending') {
                $query->where('users.is_full_payment', false);
            }

            if ($status === 'active') {
                $query->where('users.status', true);
            } elseif ($status === 'inactive') {
                $query->where('users.status', false);
            }

            $students = $query->latest('users.created_at')->paginate($perPage);

            return response()->json([
                'status' => true,
                'message' => 'Students fetched successfully.',
                'data' => $students->items(),
                'pagination' => [
                    'total' => $students->total(),
                    'current_page' => $students->currentPage(),
                    'last_page' => $students->lastPage(),
                    'per_page' => $students->perPage(),
                ],
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'An error occurred while fetching the students list.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function findstudent(Request $request)
    {
        try {
            $perPage = (int) $request->query('per_page', 10);
            if ($perPage < 1 || $perPage > 100) {
                $perPage = 10;
            }

            $search = $request->query('search');

            $query = User::leftJoin('batches', 'users.batch_id', '=', 'batches.id')
                ->where('users.role', 'student')
                ->select(
                    'users.id',
                    'users.name',
                    'users.father_name',
                    'users.mother_name',
                    'users.gender',
                    'users.date_of_birth',
                    'users.height',
                    'users.weight',
                    'users.address',
                    'users.mobile_number',
                    'users.joining_date',
                    'users.reg_no',
                    'users.email',
                    'users.role',
                    'users.batch_id',
                    'users.branch_id',
                    'users.sensei',
                    'users.belt',
                    'users.total_fee',
                    'users.status',
                    'users.id_proof_name',
                    'users.id_proof_number',
                    'users.created_at',
                    'batches.name as batch_name',
                    'users.branch_id as branch_name'
                );

            // Apply search filter if search parameter is present
            if (!empty($search)) {
                $query->where(function ($q) use ($search) {
                    $q->Where('users.reg_no', 'LIKE', "%{$search}%");
                });
            }

            $students = $query->latest('users.created_at')->paginate($perPage);

            return response()->json([
                'status' => true,
                'message' => 'Students fetched successfully.',
                'data' => $students->items(),
                'pagination' => [
                    'total' => $students->total(),
                    'current_page' => $students->currentPage(),
                    'last_page' => $students->lastPage(),
                    'per_page' => $students->perPage(),
                ],
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'An error occurred while fetching the students list.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Store a newly registered student.
     */
    public function register(Request $request)
    {
        try {
            $validated = $request->validate([
                'reg_no' => 'required|string|max:50|unique:users,reg_no',
                'name' => 'required|string|max:255',
                'father_name' => 'nullable|string|max:255',
                'mother_name' => 'nullable|string|max:255',
                'gender' => 'nullable|in:male,female,other',
                'date_of_birth' => 'nullable|date',
                'height' => 'nullable|numeric|min:0',
                'weight' => 'nullable|numeric|min:0',
                'address' => 'nullable|string',
                'mobile_number' => 'nullable|string|max:20',
                'joining_date' => 'nullable|date',
                'email' => 'nullable|string|email|max:255|unique:users,email',
                'password' => 'required|string|min:6',
                'batch_id' => 'required|exists:batches,id',
                'branch_id' => 'nullable|string|max:255',
                'sensei' => 'nullable|string|max:255',
                'belt' => 'nullable|string|max:50', // Completely optional field
                'total_fee' => 'nullable|numeric|min:0',
                'notes' => 'nullable|string',
                'id_proof_name' => 'nullable|string|max:255',
                'id_proof_number' => 'nullable|string|max:255',
            ]);

            $student = User::create([
                'reg_no' => $validated['reg_no'],
                'name' => $validated['name'],
                'father_name' => $validated['father_name'] ?? null,
                'mother_name' => $validated['mother_name'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'height' => $validated['height'] ?? null,
                'weight' => $validated['weight'] ?? null,
                'address' => $validated['address'] ?? null,
                'mobile_number' => $validated['mobile_number'] ?? null,
                'joining_date' => $validated['joining_date'] ?? null,
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'batch_id' => $validated['batch_id'],
                'branch_id' => $validated['branch_id'] ?? null,
                'sensei' => $validated['sensei'] ?? null,
                'belt' => $validated['belt'] ?? '', // Saves empty string if omitted
                'total_fee' => $validated['total_fee'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'id_proof_name' => $validated['id_proof_name'] ?? null,
                'id_proof_number' => $validated['id_proof_number'] ?? null,
                'role' => 'student',
                'status' => true,
            ]);

            return response()->json(array_merge(
                ['success' => true],
                $student->toArray()
            ), 201);
        } catch (ValidationException $e) {
            $actualErrorMessage = $e->validator->errors()->first();

            return response()->json([
                'success' => false,
                'message' => $actualErrorMessage,
                'errors' => $e->errors()
            ], 422);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while registering the student.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get specific current student's batch profile.
     */
    public function myBatch(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user->batch_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You are not assigned to any batch.'
                ], 404);
            }

            $batch = Batch::find($user->batch_id);

            if (!$batch) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your assigned batch details could not be found.'
                ], 404);
            }

            return response()->json(array_merge(
                ['success' => true],
                $batch->toArray()
            ), 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while fetching your batch data.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display a single student ledger profile record detail.
     */
    public function show($id)
    {
        try {
            $student = User::where('role', 'student')
                ->with([
                    'batch',
                    'belts' => function ($query) {
                        $query->latest('date_of_issue');
                    }
                ])
                ->find($id);

            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student record not found.'
                ], 404);
            }



            // Most recently issued belt record (null if the student has none yet)
            $latestBelt = $student->belts->first();

            $responseData = array_merge(
                ['success' => true],
                $student->toArray(),
                [

                    'latest_belt' => $latestBelt,
                ]
            );

            return response()->json($responseData, 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while retrieving student profile.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update specified student row attributes directly (Edit).
     */
    public function update(Request $request, $id)
    {
        try {
            $student = User::where('role', 'student')->findOrFail($id);

            $validated = $request->validate([
                'reg_no' => 'required|string|max:50|unique:users,reg_no,' . $id,
                'name' => 'required|string|max:255',
                'father_name' => 'nullable|string|max:255',
                'mother_name' => 'nullable|string|max:255',
                'gender' => 'nullable|in:male,female,other',
                'date_of_birth' => 'nullable|date',
                'height' => 'nullable|numeric|min:0',
                'weight' => 'nullable|numeric|min:0',
                'address' => 'nullable|string',
                'mobile_number' => 'nullable|string|max:20',
                'joining_date' => 'nullable|date',
                'email' => 'nullable|string|email|max:255|unique:users,email,' . $id,
                'password' => 'nullable|string|min:6',
                'batch_id' => 'required|exists:batches,id',
                'branch_id' => 'nullable|string|max:255',
                'sensei' => 'nullable|string|max:255',
                'belt' => 'nullable|string|max:50', // Optional field rule configurations
                'total_fee' => 'nullable|numeric|min:0',
                'notes' => 'nullable|string',
                'id_proof_name' => 'nullable|string|max:255',
                'id_proof_number' => 'nullable|string|max:255',
                'status' => 'required|in:0,1'
            ]);

            $updateData = [
                'reg_no' => $validated['reg_no'],
                'name' => $validated['name'],
                'father_name' => $validated['father_name'] ?? null,
                'mother_name' => $validated['mother_name'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'height' => $validated['height'] ?? null,
                'weight' => $validated['weight'] ?? null,
                'address' => $validated['address'] ?? null,
                'mobile_number' => $validated['mobile_number'] ?? null,
                'joining_date' => $validated['joining_date'] ?? null,
                'email' => $validated['email'],
                'batch_id' => $validated['batch_id'],
                'branch_id' => $validated['branch_id'] ?? null,
                'sensei' => $validated['sensei'] ?? null,
                'belt' => $validated['belt'] ?? '', // Keeps standard empty string default assignment
                'total_fee' => $validated['total_fee'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'id_proof_name' => $validated['id_proof_name'] ?? null,
                'id_proof_number' => $validated['id_proof_number'] ?? null,
                'status' => $validated['status'],
            ];

            if (!empty($validated['password'])) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $student->update($updateData);

            return response()->json([
                'success' => true,
                'message' => 'Student profile updated successfully.',
                'data' => $student
            ], 200);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->validator->errors()->first(),
                'errors' => $e->errors()
            ], 422);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to apply modifications onto student record entries.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified student resource permanently (Delete).
     */
    public function destroy($id)
    {
        try {
            $student = User::where('role', 'student')->findOrFail($id);

            if (
                $student->profile_image &&
                Storage::disk('public')->exists($student->profile_image)
            ) {
                Storage::disk('public')->delete($student->profile_image);
            }
            $student->delete();

            return response()->json([
                'success' => true,
                'message' => 'Student account entry dropped from server memory successfully.'
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not delete student record. Element might not exist.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    /**
     * Update Avatar
     */
    public function updateAvatar(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'avatar' => 'required|string|max:255',
            ]);

            $student = User::findOrFail($id);

            $student->update([
                'avatar' => $validated['avatar']
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Avatar updated successfully.',
                'avatar' => $student->avatar
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors' => $e->errors()
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found.'
            ], 404);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage() // Remove this in production
            ], 500);
        }
    }

    /**
     * Get Avatar
     */
    public function getAvatar($id)
    {
        try {
            $student = User::findOrFail($id);

            return response()->json([
                'success' => true,
                'avatar' => $student->avatar
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found.'
            ], 404);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage() // Remove this in production
            ], 500);
        }
    }
   public function updatePaymentStatus($id)
    {
        try {

            $user = User::findOrFail($id);

            $user->update([
                'is_full_payment' => !$user->is_full_payment,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Payment status updated successfully.',
                'data' => [
                    'id' => $user->id,
                    'is_full_payment' => $user->is_full_payment,
                ]
            ]);
        } catch (Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function updateProfileImage(Request $request, $id)
    {
        try {
            $student = User::where('role', 'student')->findOrFail($id);

            if ($request->hasFile('profile_image')) {

                if (
                    $student->profile_image &&
                    Storage::disk('public')->exists($student->profile_image)
                ) {
                    Storage::disk('public')->delete($student->profile_image);
                }

                $path = $request->file('profile_image')->store(
                    'profile-images',
                    'public'
                );

                $student->update([
                    'profile_image' => $path,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Profile image updated successfully.',
                'profile_image' => $student->profile_image,
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {

            return response()->json([
                'success' => false,
                'message' => $e->validator->errors()->first(),
                'errors' => $e->errors(),
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {

            return response()->json([
                'success' => false,
                'message' => 'Student not found.',
            ], 404);
        } catch (Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile image.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
