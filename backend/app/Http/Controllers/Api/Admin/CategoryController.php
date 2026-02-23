<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Http\Resources\CategoryResource;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        // Fetch top-level categories with children recursively (up to 3 levels usually)
        $categories = Category::whereNull('parent_id')
            ->with('children')
            ->orderBy('sort_order')
            ->get();

        return CategoryResource::collection($categories);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'integer',
            'status' => 'boolean',
        ]);

        // Check depth if parent_id is provided
        if ($request->parent_id) {
            $parent = Category::find($request->parent_id);
            $depth = 1;
            $current = $parent;
            while ($current->parent_id) {
                $depth++;
                $current = $current->parent;
                if ($depth >= 3) {
                    return response()->json(['message' => 'Maximum category depth of 3 reached.'], 422);
                }
            }
        }

        $category = Category::create($validated);
        return new CategoryResource($category);
    }

    public function show(Category $category)
    {
        return new CategoryResource($category->load('children'));
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'integer',
            'status' => 'boolean',
        ]);

        $category->update($validated);
        return new CategoryResource($category);
    }

    public function destroy(Category $category)
    {
        if ($category->children()->exists()) {
            return response()->json(['message' => 'Cannot delete category with children.'], 422);
        }
        $category->delete();
        return response()->json(['message' => 'Category deleted successfully.']);
    }
}
