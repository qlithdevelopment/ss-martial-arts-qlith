<?php

namespace App\Http\Controllers;

use App\Models\AffiliationApplication;
use Illuminate\Http\Request;

class AffiliationApplicationController extends Controller
{
    public function index()
    {
        return response()->json([
            'status' => true,
            'data' => AffiliationApplication::latest()->paginate(10),
        ]);
    }

    // Store application
    public function store(Request $request)
    {
        $validated = $request->validate([
            'academy_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'permanent_address' => 'required|string',
            'pin_code' => 'required|string|max:10',
            'district_name' => 'required|string|max:255',
            'contact_no' => 'required|string|max:20',
            'sex' => 'required|in:male,female,other',
            'date_of_birth' => 'required|date|before:today',
            'nationality' => 'required|string|max:100',
            'martial_arts_experience' => 'nullable|string',
        ]);

        $application = AffiliationApplication::create($validated);

        return response()->json([
            'status' => true,
            'message' => 'Affiliation application submitted successfully.',
            'data' => $application,
        ], 201);
    }

    // Get single application
    public function show($id)
    {
        $application = AffiliationApplication::findOrFail($id);

        return response()->json([
            'status' => true,
            'data' => $application,
        ]);
    }

    // Update application
    public function update(Request $request, $id)
    {
        $application = AffiliationApplication::findOrFail($id);

        $validated = $request->validate([
            'academy_name' => 'sometimes|required|string|max:255',
            'name' => 'sometimes|required|string|max:255',
            'permanent_address' => 'sometimes|required|string',
            'pin_code' => 'sometimes|required|string|max:10',
            'district_name' => 'sometimes|required|string|max:255',
            'contact_no' => 'sometimes|required|string|max:20',
            'sex' => 'sometimes|required|in:male,female,other',
            'date_of_birth' => 'sometimes|required|date|before:today',
            'nationality' => 'sometimes|required|string|max:100',
            'martial_arts_experience' => 'nullable|string',
        ]);

        $application->update($validated);

        return response()->json([
            'status' => true,
            'message' => 'Affiliation application updated successfully.',
            'data' => $application,
        ]);
    }

    // Delete application
    public function destroy($id)
    {
        $application = AffiliationApplication::findOrFail($id);

        $application->delete();

        return response()->json([
            'status' => true,
            'message' => 'Affiliation application deleted successfully.',
        ]);
    }
}
