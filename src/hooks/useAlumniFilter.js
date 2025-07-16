import React, { useState, useEffect, useMemo } from 'react';

const useAlumniFilter = (initialAlumni = []) => {
  const [alumni, setAlumni] = useState(initialAlumni);
  const [filteredAlumni, setFilteredAlumni] = useState(initialAlumni);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    graduationYear: '',
    degree: '',
    country: '',
    state: '',
    faculty: '',
    department: '',
    alumniStatus: '', // Added for filtering by alumni status
  });

  useEffect(() => {
    setAlumni(initialAlumni);
    setFilteredAlumni(initialAlumni);
  }, [initialAlumni]);

  useEffect(() => {
    let results = alumni;

    if (!Array.isArray(results)) { // Ensure results is always an array
      results = [];
    }

    // Apply search term filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(
        (person) =>
          person.name?.toLowerCase().includes(term) ||
          person.company?.toLowerCase().includes(term) ||
          person.position?.toLowerCase().includes(term) ||
          person.state?.toLowerCase().includes(term) ||
          person.country?.toLowerCase().includes(term) ||
          person.bio?.toLowerCase().includes(term) ||
          person.skills?.some((skill) => skill.toLowerCase().includes(term))
      );
    }

    // Apply dropdown filters
    if (filters.graduationYear) {
      results = results.filter(
        (person) => person.graduationYear?.toString() === filters.graduationYear
      );
    }

    if (filters.degree) {
      results = results.filter(
        (person) => person.degree?.toLowerCase().includes(filters.degree.toLowerCase())
      );
    }

    if (filters.country) {
      results = results.filter(
        (person) => person.country?.toLowerCase() === filters.country.toLowerCase()
      );
    }

    if (filters.state) {
      results = results.filter(
        (person) => person.state?.toLowerCase() === filters.state.toLowerCase()
      );
    }

    if (filters.faculty) {
      results = results.filter(
        (person) => person.faculty?.toLowerCase() === filters.faculty.toLowerCase()
      );
    }

    if (filters.department) {
      results = results.filter(
        (person) => person.department?.toLowerCase() === filters.department.toLowerCase()
      );
    }
    
    // Filter by alumniStatus - show all by default if no specific status filter is applied
    // This ensures new graduating students (pending) are shown unless explicitly filtered out.
    // if (filters.alumniStatus) {
    //   results = results.filter(
    //     (person) => person.alumniStatus?.toLowerCase() === filters.alumniStatus.toLowerCase()
    //   );
    // }


    setFilteredAlumni(results);
  }, [searchTerm, filters, alumni]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === 'all' ? '' : value,
      ...(key === 'country' && { state: '' }),
      ...(key === 'faculty' && { department: '' })
    }));
  };

  const resetFilters = () => {
    setFilters({
      graduationYear: '',
      degree: '',
      country: '',
      state: '',
      faculty: '',
      department: '',
      alumniStatus: '',
    });
    setSearchTerm('');
  };

  const filterOptions = useMemo(() => {
    if (!Array.isArray(alumni)) { // Guard against alumni not being an array
        return { allYears: [], allDegrees: [], allCountries: [], allStates: [], allFaculties: [], allDepartments: [], allAlumniStatuses: [] };
    }

    const allYears = [...new Set(alumni.map((person) => person.graduationYear).filter(Boolean))].sort((a, b) => b - a);
    const allDegrees = [...new Set(alumni.map((person) => person.degree).filter(Boolean))].sort();
    const allCountries = [...new Set(alumni.map((person) => person.country).filter(Boolean))].sort();
    const allFaculties = [...new Set(alumni.map((person) => person.faculty).filter(Boolean))].sort();
    
    const allStates = filters.country
      ? [...new Set(alumni
          .filter(person => person.country?.toLowerCase() === filters.country.toLowerCase())
          .map(person => person.state).filter(Boolean))]
          .sort()
      : [...new Set(alumni.map(person => person.state).filter(Boolean))].sort();

    const allDepartments = filters.faculty
      ? [...new Set(alumni
          .filter(person => person.faculty?.toLowerCase() === filters.faculty.toLowerCase())
          .map(person => person.department).filter(Boolean))]
          .sort()
      : [...new Set(alumni.map(person => person.department).filter(Boolean))].sort();
      
    const allAlumniStatuses = [...new Set(alumni.map(person => person.alumniStatus).filter(Boolean))].sort();

    return { allYears, allDegrees, allCountries, allStates, allFaculties, allDepartments, allAlumniStatuses };
  }, [alumni, filters.country, filters.faculty]);

  return {
    alumni,
    filteredAlumni,
    searchTerm,
    setSearchTerm,
    filters,
    handleFilterChange,
    resetFilters,
    filterOptions,
  };
};

export default useAlumniFilter;